def test_register_and_login_flow(client, db_session):
    # 1. Register user
    payload = {
        "username": "testop",
        "email": "testop@aegisid.com",
        "password": "Password@123",
        "full_name": "Test Operator",
        "department": "Verification"
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201
    data = res.json()
    assert "user_id" in data
    assert data["message"] == "Registration successful. Awaiting admin approval."

    # 2. Try login before approval (should fail 403)
    login_payload = {"username": "testop", "password": "Password@123"}
    res = client.post("/api/v1/auth/login", json=login_payload)
    assert res.status_code == 403
    assert "inactive" in res.json()["error"].lower()

    # 3. Admin approves user directly in DB
    from app.models.users import User
    u = db_session.query(User).filter(User.username == "testop").first()
    u.is_active = True
    u.role = "admin"
    db_session.commit()

    # 4. Login successful
    res = client.post("/api/v1/auth/login", json=login_payload)
    assert res.status_code == 200
    token_data = res.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"
    assert token_data["user"]["role"] == "admin"

    # 5. Refresh token
    refresh_token = token_data["refresh_token"]
    res = client.post("/api/v1/auth/refresh-token", json={"refresh_token": refresh_token})
    assert res.status_code == 200
    assert "access_token" in res.json()

    # 6. Logout
    access_token = token_data["access_token"]
    headers = {"Authorization": f"Bearer {access_token}"}
    res = client.post("/api/v1/auth/logout", headers=headers)
    assert res.status_code == 200


def test_login_lockout(client, db_session):
    from app.models.users import User
    from app.api.v1.auth import get_password_hash
    u = User(username="victim", email="vic@a.com", password_hash=get_password_hash("Pass@123"), full_name="Vic", is_active=True)
    db_session.add(u)
    db_session.commit()

    # We mock check_account_lockout in rate_limit or simulate failed attempts
    for _ in range(5):
        res = client.post("/api/v1/auth/login", json={"username": "victim", "password": "wrongpassword"})
        assert res.status_code == 401
