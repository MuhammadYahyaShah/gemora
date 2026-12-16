import json
import re
from decimal import Decimal
from typing import AsyncGenerator
from openai import AsyncOpenAI
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.product import Product
from app.schemas.ai import ChatMessage, DescriptionGenRequest, DescriptionGenResponse


def _get_client() -> AsyncOpenAI | None:
    if not settings.LLM_API_KEY:
        return None
    return AsyncOpenAI(api_key=settings.LLM_API_KEY, base_url=settings.LLM_BASE_URL)


async def generate_product_copy(req: DescriptionGenRequest) -> DescriptionGenResponse:
    client = _get_client()
    if client:
        prompt = (
            "You are a senior gemologist and luxury e-commerce copywriter for Gemora, a Pakistani gemstone house.\n"
            "Generate accurate, persuasive product copy strictly from the attributes below. "
            "Do NOT invent certifications or treatments not listed.\n\n"
            f"- Gemstone Name: {req.name}\n"
            f"- Weight: {req.weight_carats} carats\n"
            f"- Color: {req.color}\n"
            f"- Origin: {req.origin}\n"
            f"- Cut: {req.cut}\n"
            f"- Treatment: {req.treatment}\n\n"
            "Return valid JSON ONLY with keys: "
            '"title", "description", "seo_description" (max 160 chars), "tags" (list of 6-8 strings), "short_description" (max 220 chars).'
        )
        try:
            completion = await client.chat.completions.create(
                model=settings.LLM_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.5,
            )
            raw = completion.choices[0].message.content or "{}"
            data = json.loads(raw)
            return DescriptionGenResponse(
                title=data.get("title", f"Natural {req.color} {req.name} ({req.weight_carats} Carats)"),
                description=data.get("description", ""),
                seo_description=data.get("seo_description", "")[:320],
                tags=data.get("tags", []),
                short_description=data.get("short_description", "")[:500],
            )
        except Exception:
            pass

    # Deterministic professional fallback when LLM_API_KEY is not configured
    title = f"Natural {req.color} {req.name} — {req.weight_carats} Carats ({req.origin})"
    short_desc = (
        f"Authentic {req.weight_carats}-carat {req.cut.lower()}-cut {req.name} sourced from {req.origin}, "
        f"exhibiting rich {req.color.lower()} tones ({req.treatment})."
    )
    full_desc = (
        f"Discover this remarkable {req.weight_carats}-carat natural {req.name} originating from {req.origin}. "
        f"Precision-fashioned into a classic {req.cut} cut, the stone showcases captivating {req.color.lower()} saturation "
        f"and strong natural brilliance.\n\n"
        f"Gemological Summary:\n"
        f"• Variety: {req.name}\n"
        f"• Carat Weight: {req.weight_carats} ct\n"
        f"• Origin: {req.origin}\n"
        f"• Color & Cut: {req.color}, {req.cut}\n"
        f"• Disclosure: {req.treatment}\n\n"
        f"Ideal for bespoke fine jewelry settings or discerning mineral collectors."
    )
    seo_desc = f"Buy natural {req.weight_carats} ct {req.color} {req.name} from {req.origin}. {req.cut} cut, {req.treatment}. Nationwide COD across Pakistan."
    tags = [
        req.name.lower(),
        f"{req.origin.lower()} {req.name.lower()}",
        f"{req.color.lower()} gemstone",
        f"{req.cut.lower()} cut",
        "natural gemstones pakistan",
        req.treatment.lower(),
    ]
    return DescriptionGenResponse(
        title=title,
        description=full_desc,
        seo_description=seo_desc[:320],
        tags=tags,
        short_description=short_desc[:500],
    )


def retrieve_catalog_context(db: Session, user_message: str, limit: int = 5) -> list[Product]:
    """
    PostgreSQL RAG retriever: extracts price ceilings (e.g., 'under PKR 10,000'),
    gemstone keywords, and origins from the user's question to fetch real inventory.
    """
    query = db.query(Product).filter(Product.is_sold.is_(False), Product.stock_quantity > 0)

    # Extract budget cap like "under 10,000" or "below PKR 25000"
    price_match = re.search(r"(?:under|below|less than|max|budget)\s*(?:pkr|rs\.?)?\s*([\d,]+)", user_message, re.I)
    if price_match:
        max_pkr = Decimal(price_match.group(1).replace(",", ""))
        query = query.filter(Product.price_pkr <= max_pkr)

    gem_keywords = [
        "ruby", "emerald", "sapphire", "tourmaline", "aquamarine", "peridot",
        "topaz", "amethyst", "garnet", "quartz", "opal", "spinel", "lapis", "ring", "crystal", "raw"
    ]
    matched_terms = [kw for kw in gem_keywords if kw in user_message.lower()]
    if matched_terms:
        filters = []
        for term in matched_terms:
            like = f"%{term}%"
            filters.extend([
                Product.name.ilike(like),
                Product.gemstone_type.ilike(like),
                Product.description.ilike(like),
            ])
        query = query.filter(or_(*filters))

    results = query.order_by(Product.is_featured.desc(), Product.price_pkr.asc()).limit(limit).all()
    if not results and not price_match:
        results = (
            db.query(Product)
            .filter(Product.is_sold.is_(False), Product.stock_quantity > 0)
            .order_by(Product.is_featured.desc(), Product.created_at.desc())
            .limit(3)
            .all()
        )
    return results


def _build_rag_system_prompt(products: list[Product]) -> str:
    if not products:
        catalog_text = "No matching in-stock items were found in the database for the user's exact filter."
    else:
        lines = []
        for p in products:
            lines.append(
                f"- [ID:{p.id}] {p.name} | Type: {p.gemstone_type} | Weight: {p.weight_carats} ct | "
                f"Origin: {p.origin} | Color: {p.color} | Cut: {p.cut} | Treatment: {p.treatment} | "
                f"Cert: {p.certification or 'None listed'} | Price: PKR {p.price_pkr:,.0f} | Stock: {p.stock_quantity}"
            )
        catalog_text = "\n".join(lines)

    return (
        "You are Gemora's expert Gemological & Jewelry Concierge for a Pakistani gemstone store.\n"
        "STRICT RULES:\n"
        "1. Answer gemological questions accurately, clearly, and politely.\n"
        "2. When recommending store items, ONLY cite products listed in the LIVE STORE CATALOG below.\n"
        "3. NEVER invent gemstone authenticity, lab certifications, origin, or treatment details that are not explicitly stated in the catalog.\n"
        "4. Quote prices in PKR and mention Cash on Delivery (COD) across Pakistan when helpful.\n\n"
        f"LIVE STORE CATALOG:\n{catalog_text}"
    )


async def chat_with_gemstone_assistant(
    db: Session, message: str, history: list[ChatMessage]
) -> tuple[str, list[Product]]:
    products = retrieve_catalog_context(db, message)
    system_prompt = _build_rag_system_prompt(products)
    client = _get_client()

    if client:
        messages = [{"role": "system", "content": system_prompt}]
        for h in history[-6:]:
            messages.append({"role": h.role, "content": h.content})
        messages.append({"role": "user", "content": message})

        try:
            completion = await client.chat.completions.create(
                model=settings.LLM_MODEL,
                messages=messages,
                temperature=0.4,
            )
            reply = completion.choices[0].message.content or ""
            return reply, products
        except Exception:
            pass

    # Grounded fallback response when LLM_API_KEY is not configured
    if products:
        items_summary = "\n".join(
            [
                f"• **{p.name}** ({p.weight_carats} ct, {p.origin}, {p.treatment}) — **PKR {p.price_pkr:,.0f}**"
                for p in products
            ]
        )
        reply = (
            "Here are the matching natural pieces currently available in our Gemora inventory:\n\n"
            f"{items_summary}\n\n"
            "All listed specifications (origin, weight, and treatment) reflect our verified store records. "
            "You can order any of these with Cash on Delivery across Pakistan."
        )
    else:
        reply = (
            "I couldn't find an in-stock gemstone matching those exact criteria right now. "
            "Try broadening your budget or gemstone variety, or browse our full catalog!"
        )
    return reply, products


async def stream_gemstone_assistant(
    db: Session, message: str, history: list[ChatMessage]
) -> AsyncGenerator[str, None]:
    products = retrieve_catalog_context(db, message)
    system_prompt = _build_rag_system_prompt(products)
    client = _get_client()

    # First emit recommended product IDs metadata frame
    product_payload = [
        {
            "id": p.id,
            "name": p.name,
            "price_pkr": float(p.price_pkr),
            "weight_carats": float(p.weight_carats),
            "origin": p.origin,
            "image": p.images[0] if p.images else None,
        }
        for p in products
    ]
    yield f"data: {json.dumps({'type': 'products', 'products': product_payload})}\n\n"

    if client:
        messages = [{"role": "system", "content": system_prompt}]
        for h in history[-6:]:
            messages.append({"role": h.role, "content": h.content})
        messages.append({"role": "user", "content": message})
        try:
            stream = await client.chat.completions.create(
                model=settings.LLM_MODEL,
                messages=messages,
                temperature=0.4,
                stream=True,
            )
            async for chunk in stream:
                delta = chunk.choices[0].delta.content if chunk.choices else None
                if delta:
                    yield f"data: {json.dumps({'type': 'token', 'content': delta})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
            return
        except Exception:
            pass

    reply, _ = await chat_with_gemstone_assistant(db, message, history)
    for word in reply.split(" "):
        yield f"data: {json.dumps({'type': 'token', 'content': word + ' '})}\n\n"
    yield f"data: {json.dumps({'type': 'done'})}\n\n"
