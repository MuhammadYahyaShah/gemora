import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import app.main as main_module
from app.core.database import Base, get_db
from app.core.security import get_password_hash
from app.main import app
from app.models.category import Category
from app.models.user import User, UserRole

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture()
def db_session(monkeypatch):
    Base.metadata.create_all(bind=engine)
    monkeypatch.setattr(main_module, "SessionLocal", TestingSessionLocal)
    db = TestingSessionLocal()
    try:
        db.add(
            User(
                full_name="Admin Test",
                email="admin@gemora.pk",
                hashed_password=get_password_hash("AdminPass123!"),
                role=UserRole.ADMIN,
            )
        )
        db.add(Category(name="Gemstones", slug="gemstones-test", description="Natural stones"))
        db.commit()
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
