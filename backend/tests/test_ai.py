import io
from PIL import Image
from tests.test_auth_and_orders import get_token


def test_ai_description_chat_and_image_search(client):
    admin_token = get_token(client, "admin@gemora.pk", "AdminPass123!")

    # 1. Create a gemstone under PKR 10,000
    client.post(
        "/api/v1/products",
        json={
            "name": "Natural Hunza Garnet",
            "gemstone_type": "Garnet",
            "category_id": 1,
            "weight_carats": 4.2,
            "origin": "Hunza, Pakistan",
            "color": "Deep Wine Red",
            "cut": "Cushion",
            "treatment": "Natural / Untreated",
            "price_pkr": 7500,
            "stock_quantity": 3,
            "description": "Natural untreated garnet crystal faceted in cushion shape.",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    # 2. AI Description Generator
    desc_res = client.post(
        "/api/v1/ai/generate-description",
        json={
            "name": "Ruby",
            "weight_carats": 3.5,
            "color": "Deep Red",
            "origin": "Afghanistan",
            "cut": "Oval",
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert desc_res.status_code == 200
    assert "Ruby" in desc_res.json()["title"]
    assert len(desc_res.json()["tags"]) >= 4

    # 3. AI RAG Chatbot budget query
    chat_res = client.post(
        "/api/v1/ai/chat",
        json={"message": "Do you have any gemstones under PKR 10,000?"},
    )
    assert chat_res.status_code == 200
    assert len(chat_res.json()["recommended_products"]) >= 1

    # 4. AI Image-Based Product Search
    img = Image.new("RGB", (100, 100), color=(185, 20, 35))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)

    img_res = client.post(
        "/api/v1/ai/image-search",
        files={"file": ("ruby.jpg", buf, "image/jpeg")},
    )
    assert img_res.status_code == 200
    body = img_res.json()
    assert "predicted_category" in body
    assert "disclaimer" in body
