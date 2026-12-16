from decimal import Decimal
from pydantic import BaseModel, Field
from app.schemas.product import ProductOut


class DescriptionGenRequest(BaseModel):
    name: str = Field(..., min_length=2)
    weight_carats: Decimal = Field(..., gt=0)
    color: str
    origin: str
    cut: str
    treatment: str = "Natural / Untreated"


class DescriptionGenResponse(BaseModel):
    title: str
    description: str
    seo_description: str
    tags: list[str]
    short_description: str


class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    history: list[ChatMessage] = Field(default_factory=list)


class ChatResponse(BaseModel):
    reply: str
    recommended_products: list[ProductOut] = Field(default_factory=list)


class ImageSearchPrediction(BaseModel):
    predicted_category: str
    confidence: float
    disclaimer: str
    similar_products: list[ProductOut]
