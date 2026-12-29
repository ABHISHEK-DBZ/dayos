def test_finance_summary_integer_precision(client):
    response = client.get("/api/v1/finance/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["currency"] == "INR"
    assert isinstance(data["this_month_total_spent_minor"], int)
    assert isinstance(data["monthly_budget_minor"], int)
    assert data["monthly_budget_minor"] == 2500000 # ₹25,000 in paise

def test_khata_book_and_settlement(client):
    # 1. Fetch Khata list
    list_res = client.get("/api/v1/finance/khata")
    assert list_res.status_code == 200
    loans = list_res.json()
    assert len(loans) >= 3

    rohan_loan = next((l for l in loans if l["contact_name"] == "Rohan"), None)
    assert rohan_loan is not None
    assert rohan_loan["amount_minor"] == 200000 # ₹2,000 in paise
    assert rohan_loan["direction"] == "LENT"

    # 2. Settle ₹500 partial payment
    settle_res = client.post(
        f"/api/v1/finance/khata/{rohan_loan['id']}/settle",
        json={"amount_minor": 50000, "notes": "UPI payment received"}
    )
    assert settle_res.status_code == 200
    updated = settle_res.json()
    assert updated["settled_amount_minor"] == 50000
    assert updated["remaining_minor"] == 150000 # Remaining ₹1,500
    assert updated["status"] == "PARTIALLY_SETTLED"
