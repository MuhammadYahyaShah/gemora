import math
import re
import uuid
from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy import asc, desc, or_
from sqlalchemy.orm import Session
from app.models.category import Category
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate
from app.services.ml_service import compute_embedding_from_source


def slugify(text: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return f"{base}-{uuid.uuid4().hex[:6]}"


def list_products(
    db: Session,
    *,
    page: int = 1,
    page_size: int = 12,
    search: str | None = None,
    category_id: int | None = None,
    gemstone_type: str | None = None,
    origin: str | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    min_carats: Decimal | None = None,
    max_carats: Decimal | None = None,
    is_featured: bool | None = None,
    in_stock_only: bool = False,
    sort_by: str = "newest",
):
    query = db.query(Product)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.gemstone_type.ilike(term),
                Product.origin.ilike(term),
                Product.description.ilike(term),
            )
        )
    if category_id:
        query = query.filter(Product.category_id == category_id)
    if gemstone_type:
        query = query.filter(Product.gemstone_type.ilike(f"%{gemstone_type.strip()}%"))
    if origin:
        query = query.filter(Product.origin.ilike(f"%{origin.strip()}%"))
    if min_price is not None:
        query = query.filter(Product.price_pkr >= min_price)
    if max_price is not None:
        query = query.filter(Product.price_pkr <= max_price)
    if min_carats is not None:
        query = query.filter(Product.weight_carats >= min_carats)
    if max_carats is not None:
        query = query.filter(Product.weight_carats <= max_carats)
    if is_featured is not None:
        query = query.filter(Product.is_featured == is_featured)
    if in_stock_only:
        query = query.filter(Product.stock_quantity > 0, Product.is_sold.is_(False))

    if sort_by == "price_asc":
        query = query.order_by(asc(Product.price_pkr))
    elif sort_by == "price_desc":
        query = query.order_by(desc(Product.price_pkr))
    else:
        query = query.order_by(desc(Product.created_at))

    total = query.count()
    total_pages = max(1, math.ceil(total / page_size))
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


def create_product(db: Session, payload: ProductCreate) -> Product:
    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    data = payload.model_dump()
    if data["stock_quantity"] == 0:
        data["is_sold"] = True

    embedding = compute_embedding_from_source(data["images"][0]) if data.get("images") else None

    product = Product(**data, slug=slugify(payload.name), visual_embedding=embedding)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update_product(db: Session, product_id: int, payload: ProductUpdate) -> Product:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    updates = payload.model_dump(exclude_unset=True)
    if "category_id" in updates:
        cat = db.query(Category).filter(Category.id == updates["category_id"]).first()
        if not cat:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    for key, val in updates.items():
        setattr(product, key, val)

    if "images" in updates and updates["images"]:
        product.visual_embedding = compute_embedding_from_source(updates["images"][0])

    if product.stock_quantity == 0:
        product.is_sold = True
    elif "stock_quantity" in updates and product.stock_quantity > 0 and "is_sold" not in updates:
        product.is_sold = False

    db.commit()
    db.refresh(product)
    return product
