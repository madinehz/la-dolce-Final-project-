def test_public_settings_hide_internal_rules(client):
    response = client.get("/api/settings")

    assert response.status_code == 200
    body = response.json()
    assert body["restaurant_name"] == "La Dolce"
    assert len(body["opening_hours"]) == 7
    assert body["maximum_guests"] == 10
    for internal in ("maximum_guests_per_slot", "pending_hold_minutes", "auto_confirm_max_guests"):
        assert internal not in body


def test_admin_settings_require_authentication(client):
    assert client.get("/api/admin/settings").status_code == 401
    assert client.patch("/api/admin/settings", json={"phone": "+90 212 000 0000"}).status_code == 401


def test_admin_can_update_settings(client, auth_headers):
    response = client.patch(
        "/api/admin/settings",
        json={"phone": "+90 212 999 8877", "maximum_guests": 12, "maximum_guests_per_slot": 50},
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["maximum_guests_per_slot"] == 50
    public = client.get("/api/settings").json()
    assert public["phone"] == "+90 212 999 8877"
    assert public["maximum_guests"] == 12


def test_settings_reject_inconsistent_guest_limits(client, auth_headers):
    response = client.patch(
        "/api/admin/settings", json={"minimum_guests": 8, "maximum_guests": 4}, headers=auth_headers
    )
    assert response.status_code == 400


def test_settings_reject_invalid_opening_hours(client, auth_headers):
    week = [
        {"day": day, "open": "12:00", "close": "22:00"}
        for day in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
    ]
    week[0] = {"day": "monday", "open": "22:00", "close": "12:00"}

    response = client.patch("/api/admin/settings", json={"opening_hours": week}, headers=auth_headers)
    assert response.status_code == 422


def test_settings_accept_a_closed_day(client, auth_headers):
    week = [
        {"day": day, "open": "12:00", "close": "22:00"}
        for day in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
    ]
    week[0] = {"day": "monday", "is_closed": True}

    response = client.patch("/api/admin/settings", json={"opening_hours": week}, headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["opening_hours"][0]["is_closed"] is True
