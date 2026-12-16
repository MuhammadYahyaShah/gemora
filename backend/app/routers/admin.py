from datetime import datetime, timedelta, timezone
from decimal import Decimal
from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.dependencies.auth import require_admin
from app.models.order import Order, OrderStatus
from app.models.product import Product
from app.models.user import User

router = APIRouter(prefix="/admin", tags=["Admin Analytics"])


@router.get("/analytics")
def get_admin_analytics(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    total_revenue = (
        db.query(func.coalesce(func.sum(Order.total_amount_pkr), 0))
        .filter(Order.status != OrderStatus.CANCELLED)
        .scalar()
    ) or Decimal("0.00")

    total_orders = db.query(func.count(Order.id)).scalar() or 0
    pending_orders = (
        db.query(func.count(Order.id))
        .filter(Order.status == OrderStatus.PENDING)
        .scalar()
        or 0
    )
    total_products = db.query(func.count(Product.id)).scalar() or 0
    sold_out_products = (
        db.query(func.count(Product.id))
        .filter((Product.is_sold == True) | (Product.stock_quantity <= 0))  # noqa: E712
        .scalar()
        or 0
    )

    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=13)

    rows = (
        db.query(
            func.date(Order.created_at).label("day"),
            func.coalesce(func.sum(Order.total_amount_pkr), 0).label("revenue"),
            func.count(Order.id).label("orders"),
        )
        .filter(
            Order.status != OrderStatus.CANCELLED,
            func.date(Order.created_at) >= start_date,
        )
        .group_by(func.date(Order.created_at))
        .all()
    )

    by_day = {
        str(r.day): {"revenue_pkr": float(r.revenue), "orders": int(r.orders)}
        for r in rows
    }

    recent_sales = []
    for offset in range(14):
        d = start_date + timedelta(days=offset)
        key = str(d)
        entry = by_day.get(key, {"revenue_pkr": 0.0, "orders": 0})
        recent_sales.append(
            {
                "date": d.strftime("%b %d"),
                "revenue_pkr": entry["revenue_pkr"],
                "orders": entry["orders"],
            }
        )

    return {
        "total_revenue_pkr": float(total_revenue),
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "total_products": total_products,
        "sold_out_products": sold_out_products,
        "recent_sales": recent_sales,
    }
