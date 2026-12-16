from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from app.models.order import OrderStatus


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=50)


class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=150)
    customer_email: EmailStr
    customer_phone: str = Field(..., min_length=6, max_length=30)
    shipping_address: str = Field(..., min_length=3, max_length=500)
    city: str = Field(..., min_length=2, max_length=100)
    notes: str | None = Field(default=None, max_length=500)
    items: list[OrderItemCreate] = Field(..., min_length=1)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    product_name: str
    unit_price_pkr: Decimal
    quantity: int
    subtotal_pkr: Decimal

    model_config = ConfigDict(from_attributes=True)


class OrderOut(BaseModel):
    id: int
    order_number: str
    user_id: int | None
    customer_name: str
    customer_email: str
    customer_phone: str
    shipping_address: str
    city: str
    notes: str | None
    payment_method: str
    status: OrderStatus
    total_amount_pkr: Decimal
    items: list[OrderItemOut]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
