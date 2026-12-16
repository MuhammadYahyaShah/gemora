def get_token(client, email, password):
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    return res.json()["access_token"]


def test_rbac_and_full_order_lifecycle(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Ali Khan",
            "email": "ali@example.com",
            "password": "StrongPassword123",
            "city": "Peshawar",
        },
    )
    assert reg.status_code == 201
    customer_token = get_token(client, "ali@example.com", "StrongPassword123")
    admin_token = get_token(client, "admin@gemora.pk", "AdminPass123!")

    product_payload = {
        "name": "Natural Badakhshan Ruby",
        "gemstone_type": "Ruby",
        "category_id": 1,
        "weight_carats": 3.5,
        "origin": "Afghanistan",
        "color": "Deep Red",
        "cut": "Oval",
        "treatment": "Heat-treated",
        "price_pkr": 25000,
        "stock_quantity": 2,
        "description": "Rich pigeon-blood hue natural ruby from Badakhshan.",
    }
    forbidden = client.post(
        "/api/v1/products",
        json=product_payload,
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert forbidden.status_code == 403

    created = client.post(
        "/api/v1/products",
        json=product_payload,
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert created.status_code == 201
    product_id = created.json()["id"]

    order_res = client.post(
        "/api/v1/orders",
        json={
            "items": [{"product_id": product_id, "quantity": 1}],
            "recipient_name": "Ali Khan",
            "recipient_phone": "03001234567",
            "shipping_address": "Phase 4 Hayatabad",
            "city": "Peshawar",
        },
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert order_res.status_code == 201
    assert float(order_res.json()["total_amount_pkr"]) == 25000.0

    prod_after = client.get(f"/api/v1/products/{product_id}").json()
    assert prod_after["stock_quantity"] == 1
