def test_contact_crud_and_automation_toggle(client):
    created = client.post(
        "/api/v1/contacts",
        json={"name": "Test Contact", "email": "test@example.com"},
    )
    assert created.status_code == 200
    contact_id = created.json()["id"]

    listed = client.get("/api/v1/contacts")
    assert listed.status_code == 200
    assert any(c["id"] == contact_id for c in listed.json())

    deleted = client.delete(f"/api/v1/contacts/{contact_id}")
    assert deleted.status_code == 200
    assert client.delete(f"/api/v1/contacts/{contact_id}").status_code == 404

    automations = client.get("/api/v1/automations")
    assert automations.status_code == 200
    assert automations.json(), "seed should create at least one automation"
    rule = automations.json()[0]
    toggled = client.patch(f"/api/v1/automations/{rule['id']}/toggle")
    assert toggled.status_code == 200
    assert toggled.json()["is_active"] != rule["is_active"]
