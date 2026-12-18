from tests.conftest import ADMIN_EMAIL, ADMIN_PASSWORD


def test_login_succeeds_with_valid_credentials(client, admin):
    response = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["expires_in"] > 0


def test_login_email_is_case_insensitive(client, admin):
    response = client.post("/api/auth/login", json={"email": ADMIN_EMAIL.upper(), "password": ADMIN_PASSWORD})
    assert response.status_code == 200


def test_login_fails_with_wrong_password(client, admin):
    response = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong-password"})

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password."


def test_login_fails_for_unknown_email(client, admin):
    response = client.post("/api/auth/login", json={"email": "nobody@ladolce.com", "password": ADMIN_PASSWORD})
    assert response.status_code == 401


def test_login_fails_for_inactive_admin(client, admin, db):
    admin.is_active = False
    db.commit()

    response = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert response.status_code == 401


def test_me_returns_admin_without_password_hash(client, auth_headers):
    response = client.get("/api/auth/me", headers=auth_headers)

    assert response.status_code == 200
    body = response.json()
    assert body["email"] == ADMIN_EMAIL
    assert "password_hash" not in body
    assert "password" not in body


def test_protected_endpoint_rejects_missing_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/admin/reservations").status_code == 401


def test_protected_endpoint_rejects_invalid_token(client):
    response = client.get("/api/admin/reservations", headers={"Authorization": "Bearer not-a-real-token"})
    assert response.status_code == 401


def test_logout(client, auth_headers):
    assert client.post("/api/auth/logout", headers=auth_headers).status_code == 204
