import io

def test_aadhaar_crud_lifecycle(client, db_session, admin_auth_header):
    headers = admin_auth_header

    # 1. Upload Aadhaar PDF
    pdf_content = b"%PDF-1.4 mock pdf bytes content"
    files = {"aadhaar_pdf": ("mock_card.pdf", io.BytesIO(pdf_content), "application/pdf")}
    data = {"metadata": '{"source": "digital_download"}'}
    
    res = client.post("/api/v1/aadhaar/upload", files=files, data=data, headers=headers)
    assert res.status_code == 201
    upload_data = res.json()
    record_id = upload_data["id"]
    assert upload_data["processing_status"] == "pending_verification"
    assert upload_data["aadhaar_number"].startswith("XXXX-XXXX-")

    # 2. Get Aadhaar Record
    res = client.get(f"/api/v1/aadhaar/{record_id}", headers=headers)
    assert res.status_code == 200
    rec_data = res.json()
    assert rec_data["id"] == record_id
    assert rec_data["aadhaar_number"].startswith("XXXX-XXXX-")

    # 3. Search Aadhaar Records
    res = client.get("/api/v1/aadhaar/search?page=1&per_page=10", headers=headers)
    assert res.status_code == 200
    search_data = res.json()
    assert search_data["total"] >= 1
    assert len(search_data["results"]) >= 1

    # 4. Update Aadhaar Record
    update_payload = {"name": "Updated Verified Name", "update_reason": "Correction in spelling"}
    res = client.put(f"/api/v1/aadhaar/{record_id}", json=update_payload, headers=headers)
    assert res.status_code == 200
    assert res.json()["message"] == "Update request submitted for verification"

    # 5. Download Aadhaar Document
    res = client.get(f"/api/v1/aadhaar/download/{record_id}", headers=headers)
    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"

    # 6. Delete (Deactivate) Aadhaar Record
    res = client.delete(f"/api/v1/aadhaar/{record_id}", headers=headers)
    assert res.status_code == 200
    assert res.json()["message"] == "Aadhaar record deactivated"
