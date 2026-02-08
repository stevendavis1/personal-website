def test_assign_group_as_admin(admin_cognito_client):
    response = admin_cognito_client.post(
        "/api/admin/groups/assign",
        json={"email": "viewer@test.com", "group": "feedback-viewer"},
        headers={"Authorization": "Bearer fake-token"},
    )
    assert response.status_code == 200
    assert "added to group" in response.json()["message"]


def test_assign_group_as_nonadmin(nonadmin_cognito_client):
    response = nonadmin_cognito_client.post(
        "/api/admin/groups/assign",
        json={"email": "viewer@test.com", "group": "feedback-viewer"},
        headers={"Authorization": "Bearer fake-token"},
    )
    assert response.status_code == 403


def test_assign_invalid_group(admin_cognito_client):
    response = admin_cognito_client.post(
        "/api/admin/groups/assign",
        json={"email": "viewer@test.com", "group": "invalid-group"},
        headers={"Authorization": "Bearer fake-token"},
    )
    assert response.status_code == 422
