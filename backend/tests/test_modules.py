def test_documents_crud(client):
    created = client.post(
        "/api/v1/documents",
        json={"title": "Test Note", "category": "COLLEGE", "doc_type": "Markdown"},
    )
    assert created.status_code == 200
    doc_id = created.json()["id"]

    assert any(d["id"] == doc_id for d in client.get("/api/v1/documents").json())
    assert all(
        d["category"] == "COLLEGE"
        for d in client.get("/api/v1/documents?category=COLLEGE").json()
    )

    assert client.delete(f"/api/v1/documents/{doc_id}").status_code == 200
    assert client.delete(f"/api/v1/documents/{doc_id}").status_code == 404


def test_inbox_read_and_reply(client):
    emails = client.get("/api/v1/inbox").json()
    assert emails, "seed should create inbox messages"
    email = next(e for e in emails if not e["is_read"])

    read = client.patch(f"/api/v1/inbox/{email['id']}/read")
    assert read.status_code == 200
    assert read.json()["is_read"] is True

    replied = client.post(
        f"/api/v1/inbox/{email['id']}/reply", json={"body": "Thanks, will do."}
    )
    assert replied.status_code == 200
    assert replied.json()["reply_body"] == "Thanks, will do."
    assert replied.json()["replied_at"] is not None

    assert (
        client.post(f"/api/v1/inbox/{email['id']}/reply", json={"body": "  "}).status_code
        == 400
    )


def test_courses_and_hackathon_filter(client):
    created = client.post(
        "/api/v1/academic/courses",
        json={"code": "CS999", "name": "Test Course", "attendance_percent": 75},
    )
    assert created.status_code == 200
    assert any(
        c["id"] == created.json()["id"]
        for c in client.get("/api/v1/academic/courses").json()
    )

    hackathons = client.get("/api/v1/projects?category=HACKATHON").json()
    assert hackathons, "seed should create a hackathon project"
    assert all(p["category"] == "HACKATHON" for p in hackathons)
