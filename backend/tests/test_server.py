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

#TODO: Bad login, bad register

def test_login():
    #initialise user details
    form_username = "Simon"
    form_password= "TestPass"

    #and additional required information
    pass_hash = "fake_hashed_password"
    uid = 1
    test_token = "test-token"

    #mock a db return containing user id, the entered username, and the hashed password
    db = FakeDatabase()
    db.mock_fetchone((uid, form_username, pass_hash))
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
        #and that it contains expected information
        assert response.json() == {
            "access_token" : test_token,
            "token_type" : "bearer"
        }
    finally:
        server.app.dependency_overrides.clear()

def test_register():
    #initialise user details
    form_username = "Simon"
    form_password= "TestPass"

    #and additional required information
    pass_hash = "fake_hashed_password"
    uid = 1
    test_token = "test-token"

    #mock a db return containing user id, the entered username, and the hashed password
    db = FakeDatabase()
    db.mock_fetchone((uid, form_username, pass_hash))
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
        #and that it contains expected information
        assert response.json() == {
            "access_token" : test_token,
            "token_type" : "bearer"
        }
    finally:
        server.app.dependency_overrides.clear()