REVIEW = {"customer_name": "Sarah M.", "rating": 5, "review_text": "An absolutely amazing dining experience!"}


def test_public_reviews_only_show_visible_ones(client, auth_headers):
    client.post("/api/admin/reviews", json=REVIEW, headers=auth_headers)
    client.post(
        "/api/admin/reviews",
        json={**REVIEW, "customer_name": "Hidden Guest", "is_visible": False},
        headers=auth_headers,
    )

    names = [review["customer_name"] for review in client.get("/api/reviews").json()]
    assert names == ["Sarah M."]


def test_admin_can_edit_hide_and_delete_review(client, auth_headers):
    review = client.post("/api/admin/reviews", json=REVIEW, headers=auth_headers).json()

    edited = client.patch(f"/api/admin/reviews/{review['id']}", json={"rating": 4}, headers=auth_headers)
    assert edited.json()["rating"] == 4

    hidden = client.patch(
        f"/api/admin/reviews/{review['id']}/visibility", json={"is_visible": False}, headers=auth_headers
    )
    assert hidden.json()["is_visible"] is False
    assert client.get("/api/reviews").json() == []

    assert client.delete(f"/api/admin/reviews/{review['id']}", headers=auth_headers).status_code == 204


def test_rating_must_be_between_1_and_5(client, auth_headers):
    assert client.post("/api/admin/reviews", json={**REVIEW, "rating": 6}, headers=auth_headers).status_code == 422
    assert client.post("/api/admin/reviews", json={**REVIEW, "rating": 0}, headers=auth_headers).status_code == 422


def test_admin_reviews_require_authentication(client):
    assert client.post("/api/admin/reviews", json=REVIEW).status_code == 401
