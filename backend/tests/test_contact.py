VALID_MESSAGE = {"name": "Amin", "email": "amin@example.com", "message": "Do you have vegan options?"}


def test_valid_message_is_saved(client):
    response = client.post("/api/contact", json=VALID_MESSAGE)

    assert response.status_code == 201
    assert response.json()["id"] > 0


def test_invalid_email_is_rejected(client):
    response = client.post("/api/contact", json={**VALID_MESSAGE, "email": "not-an-email"})

    assert response.status_code == 422
    assert response.json()["errors"][0]["field"] == "email"


def test_missing_message_is_rejected(client):
    payload = {key: value for key, value in VALID_MESSAGE.items() if key != "message"}
    assert client.post("/api/contact", json=payload).status_code == 422


def test_too_short_message_is_rejected(client):
    assert client.post("/api/contact", json={**VALID_MESSAGE, "message": "Hi"}).status_code == 422


def test_admin_can_list_and_mark_messages_as_read(client, auth_headers):
    message_id = client.post("/api/contact", json=VALID_MESSAGE).json()["id"]

    inbox = client.get("/api/admin/contact", params={"is_read": False}, headers=auth_headers).json()
    assert inbox["total"] == 1

    response = client.patch(f"/api/admin/contact/{message_id}/read", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["is_read"] is True

    unread = client.get("/api/admin/contact", params={"is_read": False}, headers=auth_headers).json()
    assert unread["total"] == 0


def test_admin_can_delete_message(client, auth_headers):
    message_id = client.post("/api/contact", json=VALID_MESSAGE).json()["id"]

    assert client.delete(f"/api/admin/contact/{message_id}", headers=auth_headers).status_code == 204
    assert client.delete(f"/api/admin/contact/{message_id}", headers=auth_headers).status_code == 404


def test_admin_inbox_requires_authentication(client):
    assert client.get("/api/admin/contact").status_code == 401
