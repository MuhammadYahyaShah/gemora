from decimal import Decimal
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.dependencies.auth import require_admin
from app.models.product import Product
from app.models.user import User
from app.schemas.product import PaginatedProducts, ProductCreate, ProductOut, ProductUpdate
from app.services import cloudinary_service, product_service

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=PaginatedProducts)
def get_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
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
    sort_by: str = Query("newest", pattern="^(newest|price_asc|price_desc)$"),
    db: Session = Depends(get_db),
):
    return product_service.list_products(
        db,
        page=page,
        page_size=page_size,
        search=search,
        category_id=category_id,
        gemstone_type=gemstone_type,
        origin=origin,
        min_price=min_price,
        max_price=max_price,
        min_carats=min_carats,
        max_carats=max_carats,
        is_featured=is_featured,
        in_stock_only=in_stock_only,
        sort_by=sort_by,
    )


@router.get("/best-sellers", response_model=list[ProductOut])
def get_best_sellers(limit: int = Query(8, ge=1, le=20), db: Session = Depends(get_db)):
    return (
        db.query(Product)
        .filter(Product.is_sold.is_(False))
        .order_by(Product.is_featured.desc(), Product.created_at.desc())
        .limit(limit)
        .all()
    )


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


@router.get("/{product_id}/related", response_model=list[ProductOut])
def get_related_products(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return (
        db.query(Product)
        .filter(
            Product.id != product.id,
            Product.is_sold.is_(False),
            (Product.category_id == product.category_id)
            | (Product.gemstone_type.ilike(product.gemstone_type)),
        )
        .limit(4)
        .all()
    )


@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return product_service.create_product(db, payload)


@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return product_service.update_product(db, product_id, payload)


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    db.delete(product)
    db.commit()


@router.post("/upload-images")
async def upload_product_images(
    files: list[UploadFile] = File(...),
    _: User = Depends(require_admin),
):
    urls = []
    for file in files:
        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only image files allowed")
        url = await cloudinary_service.upload_gemstone_image(file)
        urls.append(url)
    return {"urls": urls}
