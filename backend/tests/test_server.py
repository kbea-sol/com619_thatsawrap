import base64
from datetime import datetime
from dataclasses import asdict
from fastapi.testclient import TestClient

from src.dao import daos
from src.controller.login_controller import LoginController
from src.controller.profile_controller import ProfileController
from src.dao.recipe_dao import RecipeDao
from src.models.recipe import Recipe
from src.models.comment import Comment
from src.models.ingredient import Ingredient
from src.models.step import Step
from src.models.user import User 
from src.dao.user_dao import UserDao
from http import HTTPStatus
from src.auth.session_auth import SessionAuth, oauth2_scheme as oauth2_scheme
from src.auth.password_auth import PasswordAuth
from src.server import app, dal
from tests.fakes.fake_database import FakeDatabase
from unittest.mock import MagicMock, patch
import src.server as server
import src.auth.session_auth as session_auth
import src.controller.controllers as controllers


# Simple test to ensure the file exists - provides coverage for the scaffolding
def test_app_exists():
    assert server.app is not None


def test_get_me(user_dict):
    # Initialise user details
    user_id = user_dict["account_id"]
    username = user_dict["username"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())

    controller = ProfileController(dao)

    expected_profile = {
        "user_id": user_id,
        "username": user_dict["username"],
        "units": user_dict["units"],
        "dark_mode": user_dict["dark_mode"]
    }

    # Fake authenticated user
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: User(
        **user_dict
    )

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)
        response = client.get("/api/users/me")

        # Ensure successful response
        assert response.status_code == HTTPStatus.OK

        # Check returned profile information
        assert response.json() == expected_profile

        assert "password_hash" not in response.json()

    finally:
        server.app.dependency_overrides.clear()

def test_update_me(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()

    db.mock_fetchone(
        [
            tuple(user_dict.values()),  # get_user_by_id
            None                        # get_user_by_username
        ],
        is_multiple_stubs=True
    )
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    updated_username = "updateduser"
    updated_dark_mode = True
    updated_units = "imperial"

    # Fake authenticated user
    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.patch(
            "/api/users/me",
            json={
                "username": updated_username,
                "dark_mode": updated_dark_mode,
                "units": updated_units
            }
        )

        assert response.status_code == HTTPStatus.OK

        assert response.json() == {
            "user_id": uid,
            "username": updated_username,
            "dark_mode": updated_dark_mode,
            "units": updated_units
        }

        assert "password_hash" not in response.json()

    finally:
        server.app.dependency_overrides.clear()

def test_update_password(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())

    # Mock password authentication
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_pauth.verify_password.return_value = True
    mock_pauth.hash_password.return_value = "new_fake_hash"

    controller = ProfileController(dao, mock_pauth)

    # Fake authenticated user
    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.patch(
            "/api/users/me/password",
            json={
                "current_password": "old-password",
                "new_password": "new-password"
            }
        )

        assert response.status_code == HTTPStatus.OK

        assert response.json() == {
            "detail": "Password updated successfully"
        }

        mock_pauth.verify_password.assert_called_once_with(
            "old-password",
            user_dict["password_hash"]
        )

        mock_pauth.hash_password.assert_called_once_with(
            "new-password"
        )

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

def test_get_recipe_successful():
    # Define the test recipe
    recipe_id = 0
    test_recipe = Recipe(
        recipe_id=recipe_id,
        created_by_account=3,
        title="miniWraps",
        image_blob=None,
        is_private = False,
        comments=[Comment(
            comment_id=2,
            recipe_id=recipe_id,
            account_username="alisha",
            comment_text="VeryMiniIndeed",
            created_at=datetime.now()
        )],
        ingredients=[Ingredient(
            ingredient_id=10,
            ingredient_name="Ketchup",
            quantity=1,
            sort_order=5,
            measurement_id=1
        )],
        steps=[Step(
            step_number=1,
            instruction="Put Ketchup On It"
        ),
            Step(
                step_number=2,
                instruction="Eat It"
            )
        ],
        nb_likes=9999999
    )

    # Create the expected json
    expected_json = asdict(test_recipe)
    expected_json["comments"] = [
        {
            **comment,
            "created_at" : comment["created_at"].isoformat()
        }
        for comment in expected_json["comments"]
    ]

    # Create the client
    client = TestClient(server.app)

    # Mock the method get_recipe_by_id (it is already tested in test_get_recipe_by_id)
    mock_recipe_dao = MagicMock()
    mock_recipe_dao.get_recipe_by_id.return_value = test_recipe
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao


    # Check the response is OK
    response = client.get(f"/api/recipes/{recipe_id}")

    assert response.status_code == 200
    assert response.json() == expected_json
    mock_recipe_dao.get_recipe_by_id.assert_called_once()
    server.app.dependency_overrides.pop(daos.get_recipe_dao, None)


def test_get_recipe_none_found():
    recipe_id = 99

    # Create the mock to return None
    db = FakeDatabase()
    db.mock_fetchone([None, (0,)], True)
    db.mock_fetchall(None, False)
    mock_recipe_dao = RecipeDao(db.get_connection())
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao

    # Create the client
    client = TestClient(server.app)

    # Check the response is as expected
    response = client.get(f"/api/recipes/{recipe_id}")

    assert response.status_code == 404

