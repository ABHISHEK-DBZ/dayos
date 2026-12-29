def test_health_check(client):
    response = client.get("/api/v1/system/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_login_seeded_user(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "abhishek@dayos.ai", "password": "dayos2026!"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "abhishek@dayos.ai"

def test_dashboard_overview(client):
    response = client.get("/api/v1/dashboard/overview")
    assert response.status_code == 200
    data = response.json()
    assert "Abhishek" in data["user"]["full_name"]
    tasks = data["priority_tasks"]
    expected = int(sum(1 for t in tasks if t["is_completed"]) / len(tasks) * 100) if tasks else 0
    assert data["weekly_progress_percent"] == expected
    assert len(data["schedule"]) >= 1
    assert len(data["priority_tasks"]) >= 1
