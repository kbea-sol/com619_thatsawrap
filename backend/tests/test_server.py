from fastapi.testclient import TestClient

import src.server as server
from tests.fakes.fake_database import FakeDatabase
from src.dao.user_dao import UserDao
import backend.src.auth.session_auth as session_auth
import src.dao.daos as daos
from src.models.user import User 
from http import HTTPStatus
from backend.src.auth.session_auth import oauth2_scheme as oauth2_scheme

# Simple test to ensure the file exists - provides coverage for the scaffolding
def test_app_exists():
    assert server.app is not None

def test_get_me():
    #initialise user details
    user_id = 1
    username = "Simon"
    pass_hash = "fake_hashed_password"

    #fake authenticated user
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: User(
        id=user_id,
        username=username,
        hashed_password=pass_hash,
    )

    #simulate a GET response with the overridden dependencies in place
    try:
        client = TestClient(server.app)
        response = client.get("/api/users/me")

        print(response.json())        

        #ensure successful response
        assert response.status_code == HTTPStatus.OK
        #serialises the returned object automatically
        #response uses UserPD model, so the password hash will not be included
        assert response.json() == {
            "id" : user_id,
            "username" : username
        }

    finally:
        server.app.dependency_overrides.clear()