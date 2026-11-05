from fastapi.testclient import TestClient
from src.controller.login_controller import LoginController
from src.models.user import User 
from src.dao.user_dao import UserDao
from http import HTTPStatus
from src.auth.session_auth import SessionAuth, oauth2_scheme as oauth2_scheme
from src.auth.password_auth import PasswordAuth
from tests.fakes.fake_database import FakeDatabase
from unittest.mock import MagicMock
import src.server as server
import src.auth.session_auth as session_auth
import src.controller.controllers as controllers


# Simple test to ensure the file exists - provides coverage for the scaffolding
def test_app_exists():
    assert server.app is not None

def test_get_me(user_dict):
    #initialise user details
    user_id = user_dict["account_id"]
    username = user_dict["username"]
    pass_hash = user_dict["password_hash"]

    #fake authenticated user
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: User(
        **user_dict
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
            "account_id" : user_id,
            "username" : username
        }

    finally:
        server.app.dependency_overrides.clear()

def test_login(user_dict):
    #initialise user details
    form_username = user_dict["username"]
    form_password= "TestPass"

    #and additional required information
    pass_hash = user_dict["password_hash"]
    uid = user_dict["account_id"]
    test_token = "test-token"

    #mock a db return containing user id, the entered username, and the hashed password
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #mock the auth types, setting required values
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_pauth.verify_password.return_value = True

    mock_sauth = MagicMock(spec=SessionAuth)
    mock_sauth.create_access_token.return_value = test_token

    #fake the login controller
    #Note: we don't need to fake the form as it can be passed in as data to POST
    server.app.dependency_overrides[controllers.get_login_controller] = lambda: LoginController(
        dao,
        mock_pauth,
        mock_sauth
    )

    #simulate a login request
    try:
        client = TestClient(server.app)
        response = client.post("/api/auth/login",
            data={
                "username" : form_username,
                "password" : form_password
            }
        )

        #ensure successful response
        assert response.status_code == HTTPStatus.OK
        #and that its contents are as expected
        assert "access_token" in response.cookies
        assert response.cookies["access_token"] == test_token
        cookie = response.headers["set-cookie"]
        assert "httponly" in cookie.lower()
        assert "samesite=lax" in cookie.lower()

    finally:
        server.app.dependency_overrides.clear()

def test_logout():
    client = TestClient(server.app)
    #set cookie
    client.cookies.set("access_token", "test-token")
    
    #simulate a logout request
    response = client.post("/api/auth/logout")

    #check successful response
    assert response.status_code == HTTPStatus.OK

    #check response
    assert response.json() == {
        "message": "Logged out successfully"
    }

    #check the cookie was deleted
    cookie = response.headers["set-cookie"]

    assert "access_token=" in cookie
    assert "max-age=0" in cookie.lower() or "expires=" in cookie.lower()
    assert "httponly" in cookie.lower()
    assert "samesite=lax" in cookie.lower()
    assert "path=/" in cookie.lower()

def test_register(user_dict):
    #initialise user details
    form_username = user_dict["username"]
    form_password= "TestPass"

    #and additional required information
    pass_hash = user_dict["password_hash"]
    uid = user_dict["account_id"]
    test_token = "test-token"

    #mock a db return containing user id, the entered username, and the hashed password
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #mock the auth types, setting required values
    mock_pauth = MagicMock(spec=PasswordAuth)

    mock_sauth = MagicMock(spec=SessionAuth)
    mock_sauth.create_access_token.return_value = test_token

    #fake the login controller
    #Note: we don't need to fake the form as it can be passed in as data to POST
    server.app.dependency_overrides[controllers.get_login_controller] = lambda: LoginController(
        dao,
        mock_pauth,
        mock_sauth
    )

    #simulate a login request
    try:
        client = TestClient(server.app)
        response = client.post("/api/auth/register",
            data={
                "username" : form_username,
                "password" : form_password
            }
        )

        #ensure successful response
        assert response.status_code == HTTPStatus.OK
        #and that its contents are as expected
        assert "access_token" in response.cookies
        assert response.cookies["access_token"] == test_token
        cookie = response.headers["set-cookie"]
        assert "httponly" in cookie.lower()
        assert "samesite=lax" in cookie.lower()
    finally:
        server.app.dependency_overrides.clear()