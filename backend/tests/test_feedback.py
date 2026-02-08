def test_create_feedback_unauthenticated(anon_client):
    response = anon_client.post(
        "/api/feedback",
        json={"message": "Great website!"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["message"] == "Great website!"
    assert "id" in data
    assert "createdAt" in data


def test_create_feedback_with_email(anon_client):
    response = anon_client.post(
        "/api/feedback",
        json={"message": "Nice work!", "email": "user@example.com"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "user@example.com"


def test_create_feedback_empty_message(anon_client):
    response = anon_client.post(
        "/api/feedback",
        json={"message": ""},
    )
    assert response.status_code == 422


def test_list_feedback_unauthenticated(anon_client):
    response = anon_client.get("/api/feedback")
    assert response.status_code == 401


def test_list_feedback_wrong_group(regular_user_client):
    response = regular_user_client.get(
        "/api/feedback",
        headers={"Authorization": "Bearer fake-token"},
    )
    assert response.status_code == 403


def test_list_feedback_as_viewer(viewer_client):
    # Create some feedback first
    viewer_client.post(
        "/api/feedback",
        json={"message": "Test feedback"},
    )

    response = viewer_client.get(
        "/api/feedback",
        headers={"Authorization": "Bearer fake-token"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["count"] >= 1
    assert len(data["items"]) >= 1


def test_list_feedback_as_admin(admin_client):
    # Admin should bypass group check
    admin_client.post(
        "/api/feedback",
        json={"message": "Admin test"},
    )

    response = admin_client.get(
        "/api/feedback",
        headers={"Authorization": "Bearer fake-token"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["count"] >= 1
