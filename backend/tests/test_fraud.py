import uuid
from app.models.aadhaar import AadhaarRecord

def test_fraud_and_reports_endpoints(client, db_session, admin_auth_header):
    headers = admin_auth_header

    # Seed Aadhaar Record
    rec = AadhaarRecord(aadhaar_number="998877665544", name="Fraud Test User", fraud_status="under_review", is_active=True)
    db_session.add(rec)
    db_session.commit()
    rec_id = str(rec.id)

    # 1. Trigger verification
    res = client.post(f"/api/v1/fraud/verify/{rec_id}", json={"verification_types": ["all"]}, headers=headers)
    assert res.status_code == 202
    ver_id = res.json()["verification_id"]

    # 2. Check status
    res = client.get(f"/api/v1/fraud/status/{ver_id}", headers=headers)
    assert res.status_code == 200
    status_data = res.json()
    assert status_data["overall_fraud_score"] >= 0

    # 3. Dashboard stats
    res = client.get("/api/v1/fraud/dashboard/stats", headers=headers)
    assert res.status_code == 200
    stats = res.json()
    assert "total_records" in stats
    assert "fraud_stats" in stats

    # 4. Patterns
    res = client.get("/api/v1/fraud/patterns", headers=headers)
    assert res.status_code == 200

    pat_payload = {
        "pattern_name": "New Test Fraud Pattern",
        "severity": "critical",
        "detection_rules": {"rules": [{"field": "pincode", "operator": "equals", "value": "000000", "weight": 50.0}], "threshold": 70.0}
    }
    res = client.post("/api/v1/fraud/patterns", json=pat_payload, headers=headers)
    assert res.status_code == 201

    # 5. Reports Audit Trail & Summary
    res = client.get("/api/v1/reports/audit-trail?page=1&per_page=10", headers=headers)
    assert res.status_code == 200

    res = client.get("/api/v1/reports/fraud-summary?period=monthly", headers=headers)
    assert res.status_code == 200
    assert res.headers["content-type"] == "text/csv"

    # 6. Admin System Health & Maintenance
    res = client.get("/api/v1/admin/system-health", headers=headers)
    assert res.status_code == 200

    res = client.post("/api/v1/admin/maintenance-mode", json={"enabled": True}, headers=headers)
    assert res.status_code == 200
    assert res.json()["maintenance_mode"] == True
