import uuid
from datetime import datetime, timezone
from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.schemas.order import OrderCreate


def _generate_order_number() -> str:
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d")
    return f"GMR-{stamp}-{uuid.uuid4().hex[:6].upper()}"


def create_cod_order(db: Session, payload: OrderCreate, user_id: int | None = None) -> Order:
    total = Decimal("0.00")
    order_items: list[OrderItem] = []

    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product ID {item.product_id} not found",
            )
        if product.is_sold or product.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for {product.name}",
            )

        unit_price = Decimal(str(product.price_pkr))
        subtotal = unit_price * item.quantity
        total += subtotal

        product.stock_quantity -= item.quantity
        if product.stock_quantity <= 0:
            product.stock_quantity = 0
            product.is_sold = True

        order_items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                unit_price_pkr=unit_price,
                quantity=item.quantity,
                subtotal_pkr=subtotal,
            )
        )

    order = Order(
        order_number=_generate_order_number(),
        user_id=user_id,
        customer_name=payload.customer_name.strip(),
        customer_email=payload.customer_email.strip().lower(),
        customer_phone=payload.customer_phone.strip(),
        shipping_address=payload.shipping_address.strip(),
        city=payload.city.strip(),
        notes=payload.notes.strip() if payload.notes else None,
        payment_method="COD",
        status=OrderStatus.PENDING,
        total_amount_pkr=total,
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def update_order_status(db: Session, order_id: int, new_status: OrderStatus) -> Order:
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    if new_status == OrderStatus.CANCELLED and order.status != OrderStatus.CANCELLED:
        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.stock_quantity += item.quantity
                product.is_sold = False

    order.status = new_status
    db.commit()
    db.refresh(order)
    return order
