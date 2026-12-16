from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.core.limiter import limiter
from app.core.security import get_password_hash
from app.models.user import User, UserRole
import app.models  # noqa: F401
from app.routers import admin, ai, auth, categories, orders, products, users

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Gemora API", version="1.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_dir = Path("uploads")
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

API_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(categories.router, prefix=API_PREFIX)
app.include_router(products.router, prefix=API_PREFIX)
app.include_router(orders.router, prefix=API_PREFIX)
app.include_router(ai.router, prefix=API_PREFIX)
app.include_router(admin.router, prefix=API_PREFIX)
app.include_router(users.router, prefix=API_PREFIX)


@app.on_event("startup")
def ensure_admin():
    db = SessionLocal()
    try:
        admin_email = getattr(settings, "FIRST_ADMIN_EMAIL", "admin@gemora.pk").lower()
        existing = db.query(User).filter(User.email == admin_email).first()
        if not existing:
            db.add(
                User(
                    full_name="Gemora Admin",
                    email=admin_email,
                    phone="03000000000",
                    hashed_password=get_password_hash(
                        getattr(settings, "FIRST_ADMIN_PASSWORD", "AdminPass123!")
                    ),
                    role=UserRole.ADMIN,
                    city="Peshawar",
                )
            )
            db.commit()
    finally:
        db.close()


@app.get("/health")
def health():
    return {"status": "ok"}

