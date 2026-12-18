import pytest


@pytest.fixture
def category(client, auth_headers):
    response = client.post(
        "/api/admin/menu/categories",
        json={"name": "Starters", "description": "Small plates", "display_order": 1},
        headers=auth_headers,
    )
    assert response.status_code == 201, response.text
    return response.json()


def create_item(client, auth_headers, category_id, **overrides):
    payload = {
        "category_id": category_id,
        "name": "Caesar Salad",
        "description": "Crisp romaine and parmesan.",
        "price": 18.5,
        "image_url": "https://example.com/caesar.jpg",
    }
    payload.update(overrides)
    return client.post("/api/admin/menu/items", json=payload, headers=auth_headers)


# ========== Categories ==========


def test_create_category(category):
    assert category["name"] == "Starters"
    assert category["is_active"] is True


def test_duplicate_category_name_is_rejected(client, auth_headers, category):
    response = client.post("/api/admin/menu/categories", json={"name": "starters"}, headers=auth_headers)
    assert response.status_code == 409


def test_category_with_items_cannot_be_deleted(client, auth_headers, category):
    create_item(client, auth_headers, category["id"])
    response = client.delete(f"/api/admin/menu/categories/{category['id']}", headers=auth_headers)
    assert response.status_code == 409


def test_inactive_category_is_hidden_publicly(client, auth_headers, category):
    create_item(client, auth_headers, category["id"])
    client.patch(f"/api/admin/menu/categories/{category['id']}", json={"is_active": False}, headers=auth_headers)

    assert client.get("/api/menu").json()["categories"] == []
    assert client.get(f"/api/menu/categories/{category['id']}").status_code == 404


# ========== Items ==========


def test_create_menu_item(client, auth_headers, category):
    response = create_item(client, auth_headers, category["id"])

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Caesar Salad"
    assert body["price"] == 18.5
    assert body["is_available"] is True


def test_item_price_must_be_positive(client, auth_headers, category):
    assert create_item(client, auth_headers, category["id"], price=0).status_code == 422
    assert create_item(client, auth_headers, category["id"], price=-5).status_code == 422


def test_item_needs_existing_category(client, auth_headers):
    assert create_item(client, auth_headers, 9999).status_code == 404


def test_update_menu_item(client, auth_headers, category):
    item = create_item(client, auth_headers, category["id"]).json()

    response = client.patch(
        f"/api/admin/menu/items/{item['id']}",
        json={"price": 21, "description": "Now with anchovies."},
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["price"] == 21
    assert response.json()["description"] == "Now with anchovies."


def test_update_rejects_null_for_required_field(client, auth_headers, category):
    item = create_item(client, auth_headers, category["id"]).json()
    response = client.patch(f"/api/admin/menu/items/{item['id']}", json={"name": None}, headers=auth_headers)
    assert response.status_code == 400


def test_delete_menu_item(client, auth_headers, category):
    item = create_item(client, auth_headers, category["id"]).json()

    assert client.delete(f"/api/admin/menu/items/{item['id']}", headers=auth_headers).status_code == 204
    assert client.get(f"/api/menu/items/{item['id']}").status_code == 404


def test_public_menu_hides_unavailable_items(client, auth_headers, category):
    available = create_item(client, auth_headers, category["id"], name="Bruschetta").json()
    hidden = create_item(client, auth_headers, category["id"], name="Soup of the Day").json()

    response = client.patch(
        f"/api/admin/menu/items/{hidden['id']}/availability", json={"is_available": False}, headers=auth_headers
    )
    assert response.status_code == 200

    menu = client.get("/api/menu").json()
    names = [item["name"] for item in menu["categories"][0]["items"]]
    assert names == [available["name"]]
    assert client.get(f"/api/menu/items/{hidden['id']}").status_code == 404
    assert "is_available" not in menu["categories"][0]["items"][0]


def test_public_items_can_be_filtered_by_signature(client, auth_headers, category):
    create_item(client, auth_headers, category["id"], name="Truffle Pasta", is_signature=True)
    create_item(client, auth_headers, category["id"], name="Garden Salad")

    response = client.get("/api/menu/items", params={"signature": True})
    assert [item["name"] for item in response.json()] == ["Truffle Pasta"]


def test_admin_menu_requires_authentication(client):
    assert client.post("/api/admin/menu/categories", json={"name": "Desserts"}).status_code == 401
    assert client.get("/api/admin/menu/items").status_code == 401
