from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.limiter import limiter
from app.dependencies.auth import require_admin
from app.models.user import User
from app.schemas.ai import (
    ChatRequest,
    ChatResponse,
    DescriptionGenRequest,
    DescriptionGenResponse,
    ImageSearchPrediction,
)
from app.services import llm_service, ml_service

router = APIRouter(prefix="/ai", tags=["AI & ML Features"])


@router.post("/generate-description", response_model=DescriptionGenResponse)
@limiter.limit("20/minute")
async def generate_description(
    request: Request,
    payload: DescriptionGenRequest,
    _: User = Depends(require_admin),
):
    return await llm_service.generate_product_copy(payload)


@router.post("/chat", response_model=ChatResponse)
@limiter.limit("30/minute")
async def gemstone_chatbot(
    request: Request,
    payload: ChatRequest,
    db: Session = Depends(get_db),
):
    reply, products = await llm_service.chat_with_gemstone_assistant(
        db, payload.message, payload.history
    )
    return ChatResponse(reply=reply, recommended_products=products)


@router.post("/chat/stream")
@limiter.limit("30/minute")
async def gemstone_chatbot_stream(
    request: Request,
    payload: ChatRequest,
    db: Session = Depends(get_db),
):
    return StreamingResponse(
        llm_service.stream_gemstone_assistant(db, payload.message, payload.history),
        media_type="text/event-stream",
    )


@router.post("/image-search", response_model=ImageSearchPrediction)
@limiter.limit("20/minute")
async def image_based_search(
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a valid image file (JPEG, PNG, WebP).",
        )
    image_bytes = await file.read()
    if len(image_bytes) > 8 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Image size must be under 8 MB.",
        )
    return ml_service.search_similar_gemstones(db, image_bytes)
