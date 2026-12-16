from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.category import CategoryOut


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    gemstone_type: str = Field(..., min_length=2, max_length=100)
    category_id: int
    weight_carats: Decimal = Field(..., gt=0)
    origin: str = Field(..., min_length=2, max_length=120)
    color: str = Field(..., min_length=2, max_length=80)
    cut: str = Field(..., min_length=2, max_length=80)
    treatment: str = Field(default="Natural / Untreated", max_length=120)
    certification: str | None = Field(default=None, max_length=150)
    price_pkr: Decimal = Field(..., gt=0)
    stock_quantity: int = Field(default=1, ge=0)
    is_sold: bool = False
    is_featured: bool = False
    short_description: str | None = Field(default=None, max_length=500)
    description: str = Field(..., min_length=10)
    seo_description: str | None = Field(default=None, max_length=320)
    tags: list[str] = Field(default_factory=list)
    images: list[str] = Field(default_factory=list)


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=200)
    gemstone_type: str | None = Field(default=None, min_length=2, max_length=100)
    category_id: int | None = None
    weight_carats: Decimal | None = Field(default=None, gt=0)
    origin: str | None = Field(default=None, min_length=2, max_length=120)
    color: str | None = Field(default=None, min_length=2, max_length=80)
    cut: str | None = Field(default=None, min_length=2, max_length=80)
    treatment: str | None = Field(default=None, max_length=120)
    certification: str | None = Field(default=None, max_length=150)
    price_pkr: Decimal | None = Field(default=None, gt=0)
    stock_quantity: int | None = Field(default=None, ge=0)
    is_sold: bool | None = None
    is_featured: bool | None = None
    short_description: str | None = Field(default=None, max_length=500)
    description: str | None = None
    seo_description: str | None = Field(default=None, max_length=320)
    tags: list[str] | None = None
    images: list[str] | None = None


class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    gemstone_type: str
    category_id: int
    category: CategoryOut | None = None
    weight_carats: Decimal
    origin: str
    color: str
    cut: str
    treatment: str
    certification: str | None
    price_pkr: Decimal
    stock_quantity: int
    is_sold: bool
    is_featured: bool
    short_description: str | None
    description: str
    seo_description: str | None
    tags: list[str]
    images: list[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PaginatedProducts(BaseModel):
    items: list[ProductOut]
    total: int
    page: int
    page_size: int
    total_pages: int
