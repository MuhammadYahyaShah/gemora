import os
import uuid
import cloudinary
import cloudinary.uploader
from fastapi import UploadFile
from app.core.config import settings

if settings.CLOUDINARY_CLOUD_NAME and settings.CLOUDINARY_API_KEY:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


async def upload_gemstone_image(file: UploadFile) -> str:
    content = await file.read()
    if settings.CLOUDINARY_CLOUD_NAME and settings.CLOUDINARY_API_KEY:
        result = cloudinary.uploader.upload(
            content,
            folder="gemora/products",
            resource_type="image",
        )
        return result["secure_url"]

    os.makedirs("uploads", exist_ok=True)
    ext = os.path.splitext(file.filename or "gem.jpg")[1] or ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join("uploads", filename)
    with open(filepath, "wb") as f:
        f.write(content)
    return f"/uploads/{filename}"
