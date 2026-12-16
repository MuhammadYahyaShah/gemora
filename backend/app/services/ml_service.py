import io
import math
import urllib.request
import numpy as np
from PIL import Image, ImageFilter, ImageStat
from sqlalchemy.orm import Session
from app.models.product import Product


# Canonical HSV/RGB spectral centroids for common gemstones (used for visual category hints)
GEMSTONE_SPECTRAL_PROFILES = {
    "Ruby": {"hue_range": [(0.93, 1.0), (0.0, 0.04)], "min_sat": 0.45, "val_range": (0.25, 0.88)},
    "Emerald": {"hue_range": [(0.26, 0.44)], "min_sat": 0.40, "val_range": (0.25, 0.85)},
    "Sapphire": {"hue_range": [(0.56, 0.72)], "min_sat": 0.40, "val_range": (0.20, 0.88)},
    "Peridot": {"hue_range": [(0.16, 0.26)], "min_sat": 0.42, "val_range": (0.45, 0.92)},
    "Aquamarine / Topaz": {"hue_range": [(0.48, 0.56)], "min_sat": 0.25, "val_range": (0.55, 0.96)},
    "Amethyst": {"hue_range": [(0.73, 0.86)], "min_sat": 0.32, "val_range": (0.25, 0.88)},
    "Citrine / Amber": {"hue_range": [(0.07, 0.15)], "min_sat": 0.45, "val_range": (0.45, 0.95)},
    "Tourmaline / Garnet": {"hue_range": [(0.87, 0.93), (0.02, 0.07)], "min_sat": 0.35, "val_range": (0.18, 0.80)},
    "Quartz / Diamond / Crystal": {"hue_range": [(0.0, 1.0)], "min_sat": 0.0, "val_range": (0.65, 1.0)},
}


def _load_image_from_bytes(data: bytes) -> Image.Image:
    img = Image.open(io.BytesIO(data)).convert("RGB")
    return img.resize((128, 128), Image.Resampling.LANCZOS)


def _load_image_from_url_or_path(source: str) -> Image.Image | None:
    try:
        if source.startswith("/uploads/"):
            local_path = source.lstrip("/")
            with open(local_path, "rb") as f:
                return _load_image_from_bytes(f.read())
        if source.startswith("http://") or source.startswith("https://"):
            req = urllib.request.Request(source, headers={"User-Agent": "GemoraBot/1.0"})
            with urllib.request.urlopen(req, timeout=5) as resp:
                return _load_image_from_bytes(resp.read())
    except Exception:
        return None
    return None


def extract_visual_embedding(img: Image.Image) -> list[float]:
    """
    Extracts a 68-dimensional L2-normalized perceptual descriptor:
    - 36-bin center-weighted HSV Hue histogram (focuses on the stone in frame center)
    - 16-bin Saturation histogram
    - 12-bin Value (brightness/luster) histogram
    - 4 spatial facet/edge sharpness statistics
    """
    # Crop center 70% to reduce background noise
    w, h = img.size
    crop = img.crop((int(w * 0.15), int(h * 0.15), int(w * 0.85), int(h * 0.85)))
    hsv = np.asarray(crop.convert("HSV"), dtype=np.float32) / 255.0

    h_chan = hsv[:, :, 0].ravel()
    s_chan = hsv[:, :, 1].ravel()
    v_chan = hsv[:, :, 2].ravel()

    # Weight hue histogram by saturation so white/gray backgrounds don't skew hue
    hue_hist, _ = np.histogram(h_chan, bins=36, range=(0.0, 1.0), weights=s_chan + 0.05)
    sat_hist, _ = np.histogram(s_chan, bins=16, range=(0.0, 1.0))
    val_hist, _ = np.histogram(v_chan, bins=12, range=(0.0, 1.0))

    edges = crop.convert("L").filter(ImageFilter.FIND_EDGES)
    edge_stat = ImageStat.Stat(edges)
    texture_feats = np.array(
        [
            edge_stat.mean[0] / 255.0,
            edge_stat.stddev[0] / 255.0,
            float(np.mean(s_chan)),
            float(np.mean(v_chan)),
        ],
        dtype=np.float32,
    )

    vec = np.concatenate([hue_hist, sat_hist, val_hist, texture_feats]).astype(np.float32)
    norm = np.linalg.norm(vec)
    if norm > 0:
        vec = vec / norm
    return [round(float(x), 6) for x in vec]


def compute_embedding_from_source(source: str) -> list[float] | None:
    img = _load_image_from_url_or_path(source)
    if img is None:
        return None
    return extract_visual_embedding(img)


def predict_gemstone_category(img: Image.Image) -> tuple[str, float]:
    w, h = img.size
    crop = img.crop((int(w * 0.2), int(h * 0.2), int(w * 0.8), int(h * 0.8)))
    hsv = np.asarray(crop.convert("HSV"), dtype=np.float32) / 255.0

    # Filter out pure white/black background pixels
    fg_mask = (hsv[:, :, 2] > 0.12) & ~((hsv[:, :, 1] < 0.12) & (hsv[:, :, 2] > 0.88))
    if np.sum(fg_mask) < 25:
        fg_mask = np.ones(hsv.shape[:2], dtype=bool)

    fg_h = hsv[:, :, 0][fg_mask]
    fg_s = hsv[:, :, 1][fg_mask]
    fg_v = hsv[:, :, 2][fg_mask]

    mean_sat = float(np.mean(fg_s))
    mean_val = float(np.mean(fg_v))

    if mean_sat < 0.16 and mean_val > 0.60:
        return "Quartz / Diamond / Crystal", round(min(0.89, 0.62 + (0.20 - mean_sat)), 2)

    best_label = "Gemstones"
    best_score = 0.0

    for label, prof in GEMSTONE_SPECTRAL_PROFILES.items():
        if label == "Quartz / Diamond / Crystal":
            continue
        hue_match = np.zeros_like(fg_h, dtype=bool)
        for lo, hi in prof["hue_range"]:
            hue_match |= (fg_h >= lo) & (fg_h <= hi)
        hue_ratio = float(np.mean(hue_match))
        sat_score = 1.0 - min(1.0, abs(mean_sat - prof["min_sat"]) * 1.2)
        score = (0.72 * hue_ratio) + (0.28 * sat_score)
        if score > best_score:
            best_score = score
            best_label = label

    confidence = round(max(0.42, min(0.92, best_score)), 2)
    return best_label, confidence


def search_similar_gemstones(db: Session, image_bytes: bytes, top_k: int = 4) -> dict:
    img = _load_image_from_bytes(image_bytes)
    predicted_category, confidence = predict_gemstone_category(img)
    query_vec = np.array(extract_visual_embedding(img), dtype=np.float32)

    candidates = db.query(Product).filter(Product.is_sold.is_(False)).all()
    scored: list[tuple[float, Product]] = []

    primary_keyword = predicted_category.split("/")[0].strip().lower()

    for prod in candidates:
        sim = 0.0
        if prod.visual_embedding and len(prod.visual_embedding) == len(query_vec):
            prod_vec = np.array(prod.visual_embedding, dtype=np.float32)
            sim = float(np.dot(query_vec, prod_vec))
        else:
            # Fallback metadata affinity if product has no precomputed image embedding yet
            if primary_keyword in prod.gemstone_type.lower() or primary_keyword in prod.name.lower():
                sim += 0.55
            if primary_keyword in prod.color.lower():
                sim += 0.25

        # Boost items whose gemstone_type matches the predicted spectral category
        if primary_keyword in prod.gemstone_type.lower():
            sim += 0.20

        scored.append((sim, prod))

    scored.sort(key=lambda pair: pair[0], reverse=True)
    similar_products = [prod for _, prod in scored[:top_k]]

    return {
        "predicted_category": predicted_category,
        "confidence": confidence,
        "disclaimer": (
            "AI Visual Suggestion Only: Predictions are based on color, luster, and facet pattern similarity. "
            "Physical gemological testing (refractive index, specific gravity, spectroscopy) is required for certification."
        ),
        "similar_products": similar_products,
    }
