def test_task_lifecycle(client):
    # 1. List tasks
    list_res = client.get("/api/v1/tasks")
    assert list_res.status_code == 200
    initial_count = len(list_res.json())

    # 2. Create task
    create_res = client.post(
        "/api/v1/tasks",
        json={
            "title": "Prepare Pitch Deck for Hackathon",
            "priority": "HIGH",
            "status": "TODO"
        }
    )
    assert create_res.status_code == 200
    task_id = create_res.json()["id"]

    # 3. Toggle completed
    patch_res = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"is_completed": True}
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True
    assert patch_res.json()["status"] == "DONE"

    # 4. Delete task
    del_res = client.delete(f"/api/v1/tasks/{task_id}")
    assert del_res.status_code == 200
