from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.product import Product
from app.models.user import User
from app.schemas.product import ProductOut
from app.schemas.user import UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["Users & Wishlist"])


@router.patch("/me", response_model=UserOut)
def update_profile(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for key, val in payload.model_dump(exclude_unset=True).items():
        setattr(current_user, key, val)
    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/wishlist", response_model=list[ProductOut])
def get_wishlist(current_user: User = Depends(get_current_user)):
    return current_user.wishlist


@router.post("/wishlist/{product_id}", response_model=list[ProductOut])
def toggle_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    if any(p.id == product_id for p in current_user.wishlist):
        current_user.wishlist = [p for p in current_user.wishlist if p.id != product_id]
    else:
        current_user.wishlist.append(product)

    db.commit()
    db.refresh(current_user)
    return current_user.wishlist
