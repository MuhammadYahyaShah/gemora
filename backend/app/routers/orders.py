from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.limiter import limiter
from app.dependencies.auth import get_current_user, get_optional_user, require_admin
from app.models.order import Order
from app.models.user import User
from app.schemas.order import OrderCreate, OrderOut, OrderStatusUpdate
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["Orders (Cash on Delivery)"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
@limiter.limit("15/minute")
def place_cod_order(
    request: Request,
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    return order_service.create_cod_order(db, payload, user_id=current_user.id if current_user else None)


@router.get("/me", response_model=list[OrderOut])
def my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/track/{order_number}", response_model=OrderOut)
def track_guest_order(
    order_number: str,
    email: str = Query(...),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .filter(Order.order_number == order_number.strip(), Order.customer_email == email.strip().lower())
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found for that email")
    return order


@router.get("", response_model=list[OrderOut])
def list_all_orders(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return order_service.update_order_status(db, order_id, payload.status)
