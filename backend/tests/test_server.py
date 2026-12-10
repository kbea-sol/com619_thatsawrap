import base64
from datetime import datetime
from dataclasses import asdict
from types import SimpleNamespace
import json
import pytest
from fastapi.testclient import TestClient
from fastapi.exceptions import ResponseValidationError
from src.dao import daos
from src.controller.login_controller import LoginController
from src.controller.profile_controller import ProfileController
from src.dao.recipe_dao import RecipeDao
from src.models.recipe import Recipe
from src.models.responses.recipe_response import RecipeResponse
from src.models.responses.measurement_unit_response import MeasurementUnitResponse
from src.models.comment import Comment
from src.models.ingredient import Ingredient
from src.models.step import Step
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
    # Initialise user details
    user_id = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())

    controller = ProfileController(dao)

    expected_profile = {
        "user_id": user_id,
        "username": user_dict["username"]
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
            }
        )

        assert response.status_code == HTTPStatus.OK

        assert response.json() == {
            "user_id": uid,
            "username": updated_username,
        }

        assert "password_hash" not in response.json()

    finally:
        server.app.dependency_overrides.clear()

def test_get_preferences(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)
        response = client.get("/api/users/preferences")

        assert response.status_code == HTTPStatus.OK

        assert response.json() == {
            "user_id": uid,
            "dark_mode": user_dict["dark_mode"],
            "units": user_dict["units"]
        }

    finally:
        server.app.dependency_overrides.clear()

def test_get_preferences_no_user(user_dict):
    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)
        response = client.get("/api/users/preferences")

        assert response.status_code == HTTPStatus.NOT_FOUND

    finally:
        server.app.dependency_overrides.clear()

def test_update_preferences(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    updated_preferences = {
        "dark_mode": True,
        "units": "metric"
    }

    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.patch(
            "/api/users/preferences",
            json=updated_preferences
        )

        assert response.status_code == HTTPStatus.OK

        assert response.json() == {
            "user_id": uid,
            "dark_mode": True,
            "units": "metric"
        }

    finally:
        server.app.dependency_overrides.clear()

def test_update_preferences_update_fail(user_dict):
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(0)

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.patch(
            "/api/users/preferences",
            json={
                "dark_mode": True
            }
        )

        assert response.status_code == HTTPStatus.INTERNAL_SERVER_ERROR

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

# AVATAR ENDPOINTS

def test_upload_avatar(user_dict):
    uid = user_dict["account_id"]
    image = user_dict["pfp_blob"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.post(
            "/api/users/me/avatar",
            files={
                "pfp_blob": ("avatar.jpg", image, "image/jpeg")
            }
        )

        assert response.status_code == HTTPStatus.OK
        assert response.json() == {
            "detail": "Avatar updated successfully"
        }

    finally:
        server.app.dependency_overrides.clear()

def test_upload_avatar_invalid_image(user_dict):
    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: User(**user_dict)

    mock_controller = MagicMock(spec=ProfileController)
    mock_controller.update_avatar.side_effect = server.http_exceptions.INVALID_IMAGE_EXCEPTION

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: mock_controller

    try:
        client = TestClient(server.app)

        response = client.post(
            "/api/users/me/avatar",
            files={
                "pfp_blob": ("avatar.jpg", b"invalid-image", "image/jpeg")
            }
        )

        assert response.status_code == HTTPStatus.UNPROCESSABLE_ENTITY

        mock_controller.update_avatar.assert_called_once()

    finally:
        server.app.dependency_overrides.clear()

def test_get_user_avatar(user_dict):
    image = user_dict["pfp_blob"]
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.get(f"/api/users/{uid}/avatar")

        assert response.status_code == HTTPStatus.OK
        assert response.content == image
        assert response.headers["content-type"] == "image/jpeg"

    finally:
        server.app.dependency_overrides.clear()

def test_get_user_avatar_not_found(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    controller = ProfileController(dao)

    server.app.dependency_overrides[
        controllers.get_profile_controller
    ] = lambda: controller

    try:
        client = TestClient(server.app)

        response = client.get(f"/api/users/{uid}/avatar")

        assert response.status_code == HTTPStatus.NOT_FOUND

    finally:
        server.app.dependency_overrides.clear()

@pytest.mark.parametrize("user_account_bool", [True, False])
def test_get_recipe_successful(user_account_bool):

    try:
        # Define the test recipe
        recipe_id = 0
        account_id = 3
        test_recipe = Recipe(
            recipe_id=recipe_id,
            created_by_account=account_id,
            title="miniWraps",
            image_blob=None,
            is_private = False,
            comments=[Comment(
                comment_id=2,
                recipe_id=recipe_id,
                account_id=account_id,
                account_username="alisha",
                comment_text="VeryMiniIndeed",
                created_at=datetime.now()
            )],
            ingredients=[
                Ingredient(
                    ingredient_id=10,
                    ingredient_name="Ketchup",
                    sort_order=5,
                    metric_unit="ml",
                    imperial_unit="dollop",
                    metric_quantity=1,
                    imperial_quantity=1
                )
            ],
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

        test_recipe_response = RecipeResponse(
            recipe=test_recipe,
            is_liked_by_current_user = user_account_bool,
            is_favourited_by_current_user = user_account_bool,
            is_owned_by_current_user = user_account_bool

        )

        # Create the expected json
        expected_json = asdict(test_recipe_response)
        expected_json["recipe"]["comments"] = [
            {
                **comment,
                "created_at" : comment["created_at"].isoformat()
            }
            for comment in expected_json["recipe"]["comments"]
        ]

        # Create the client
        client = TestClient(server.app)

        # Create a MagicMock for the DAOs
        mock_dao = MagicMock()

        # Mock the DAO methods as they all have dedicated unit tests
        mock_dao.get_recipe_by_id.return_value = test_recipe
        mock_dao.is_recipe_liked_by_user.return_value = user_account_bool
        mock_dao.is_recipe_favourited_by_user.return_value = user_account_bool

        # overide the DAOs in server.get_recipe with the mockdao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_like_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_favourite_dao] = lambda: mock_dao

        # Patch the user depending on user_account_bool
        user = None
        if user_account_bool:
            user = User(
                account_id = account_id,
                username = "Aids Willy",
                password_hash = "",
                pfp_blob = None,
                created_at = datetime.now(),
                dark_mode = False,
                units = "Imperial"
            )
        server.app.dependency_overrides[session_auth.get_current_user_or_guest] = lambda: user

        # Check the response is OK
        response = client.get(f"/api/recipes/{recipe_id}")

        # Check the result of the API call
        assert response.status_code == 200
        assert response.json() == expected_json

        # Check the mocks are called the correct number of times
        mock_dao.get_recipe_by_id.assert_called_once()
        mock_dao.is_recipe_liked_by_user.assert_called_once()
        mock_dao.is_recipe_favourited_by_user.assert_called_once()

    finally:
        # Pop the patches
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(daos.get_like_dao, None)
        server.app.dependency_overrides.pop(daos.get_favourite_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user_or_guest, None)

def test_get_recipe_none_found():
    try:
        recipe_id = 99

        # Create the mock to return None
        db = FakeDatabase()
        db.mock_fetchone([None, (0,)], True)
        db.mock_fetchall(None, False)
        mock_recipe_dao = RecipeDao(db.get_connection())
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao

        # Override the dependencies which are only needed to unblock the method
        server.app.dependency_overrides[session_auth.get_current_user_or_guest] = lambda: None
        server.app.dependency_overrides[daos.get_like_dao] = lambda: MagicMock()
        server.app.dependency_overrides[daos.get_favourite_dao] = lambda: MagicMock()


        # Create the client
        client = TestClient(server.app)

        # Check the response is as expected
        response = client.get(f"/api/recipes/{recipe_id}")

        assert response.status_code == 404
    finally:
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)

@pytest.mark.parametrize("logged_in_user", [
    None, 
    User(
        1, "username", "password_hash", None, datetime.now(), False, "metric"
    )
])
def test_get_recipe_private(logged_in_user):

    try:
        # Define the test recipe
        recipe_id = 0
        account_id = 3
        test_recipe = Recipe(
            recipe_id=recipe_id,
            created_by_account=account_id,
            title="superPrivate",
            image_blob=None,
            is_private = True,
            comments=[Comment(
                comment_id=2,
                account_id=account_id,
                recipe_id=recipe_id,
                account_username="alisha",
                comment_text="VeryMiniIndeed",
                created_at=datetime.now()
            )],
            ingredients=[],
            steps=[],
            nb_likes=0
        )

        # Create the client
        client = TestClient(server.app)

        # Create a MagicMock for the DAOs
        mock_dao = MagicMock()

        # Mock the DAO methods as they all have dedicated unit tests
        mock_dao.get_recipe_by_id.return_value = test_recipe

        # Override the DAOs in server.get_recipe with the mockdao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_like_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_favourite_dao] = lambda: mock_dao

        # Override the user with the parameterised user
        server.app.dependency_overrides[session_auth.get_current_user_or_guest] = lambda: logged_in_user

        # Check the response is the correct exception
        response = client.get(f"/api/recipes/{recipe_id}")

        # Check the result of the API call is correct
        assert response.status_code == 403
        assert response.json() == {"detail": "Insufficient permissions to access content"}

        # Check the mocks are called the correct number of times
        mock_dao.get_recipe_by_id.assert_called_once()

    

    finally:
        # Pop the patches
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(daos.get_like_dao, None)
        server.app.dependency_overrides.pop(daos.get_favourite_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user_or_guest, None)


@pytest.mark.parametrize("dao_result", [True, False])
def test_like_recipe(dao_result):
    try:
        recipe_id = 5
        account_id = 10

        user = User(
            account_id=account_id,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_dao = MagicMock()
        mock_dao.like_recipe.return_value = dao_result

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.get_recipe_by_id.return_value = SimpleNamespace(
            is_private=False,
            created_by_account=account_id
        )

        server.app.dependency_overrides[daos.get_like_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: user

        client = TestClient(server.app)
        response = client.put(f"/api/recipes/{recipe_id}/like")

        mock_dao.like_recipe.assert_called_once_with(recipe_id, account_id)

        assert response.status_code == 200
        assert response.json() == {
            "success": dao_result,
            "message": ""
        }

    finally:
        server.app.dependency_overrides.pop(daos.get_like_dao, None)
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user, None)


@pytest.mark.parametrize("dao_result", [True, False])
def test_unlike_recipe(dao_result):
    try:
        recipe_id = 5
        account_id = 10

        user = User(
            account_id=account_id,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_dao = MagicMock()
        mock_dao.unlike_recipe.return_value = dao_result

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.get_recipe_by_id.return_value = SimpleNamespace(
            is_private=False,
            created_by_account=account_id
        )

        server.app.dependency_overrides[daos.get_like_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: user

        client = TestClient(server.app)
        response = client.delete(f"/api/recipes/{recipe_id}/like")

        mock_dao.unlike_recipe.assert_called_once_with(recipe_id, account_id)

        assert response.status_code == 200
        assert response.json() == {
            "success": dao_result,
            "message": ""
        }

    finally:
        server.app.dependency_overrides.pop(daos.get_like_dao, None)
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user, None)


@pytest.mark.parametrize("dao_result", [True, False])
def test_favourite_recipe(dao_result):
    try:
        recipe_id = 5
        account_id = 10

        user = User(
            account_id=account_id,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_dao = MagicMock()
        mock_dao.favourite_recipe.return_value = dao_result

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.get_recipe_by_id.return_value = SimpleNamespace(
            is_private=False,
            created_by_account=account_id
        )

        server.app.dependency_overrides[daos.get_favourite_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: user

        client = TestClient(server.app)
        response = client.put(f"/api/recipes/{recipe_id}/favourite")

        mock_dao.favourite_recipe.assert_called_once_with(recipe_id, account_id)

        assert response.status_code == 200
        assert response.json() == {
            "success": dao_result,
            "message": ""
        }

    finally:
        server.app.dependency_overrides.pop(daos.get_favourite_dao, None)
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user, None)


@pytest.mark.parametrize("dao_result", [True, False])
def test_unfavourite_recipe(dao_result):
    try:
        recipe_id = 5
        account_id = 10

        user = User(
            account_id=account_id,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_dao = MagicMock()
        mock_dao.unfavourite_recipe.return_value = dao_result

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.get_recipe_by_id.return_value = SimpleNamespace(
            is_private=False,
            created_by_account=account_id
        )

        server.app.dependency_overrides[daos.get_favourite_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: user

        client = TestClient(server.app)
        response = client.delete(f"/api/recipes/{recipe_id}/favourite")

        mock_dao.unfavourite_recipe.assert_called_once_with(recipe_id, account_id)

        assert response.status_code == 200
        assert response.json() == {
            "success": dao_result,
            "message": ""
        }

    finally:
        server.app.dependency_overrides.pop(daos.get_favourite_dao, None)
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user, None)



@pytest.mark.parametrize("dao_result", [True, False])
def test_add_comment(dao_result):
    try:
        recipe_id = 5
        account_id = 10
        comment_text = "This wrap is delicious!"

        user = User(
            account_id=account_id,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_dao = MagicMock()
        mock_dao.add_comment.return_value = dao_result

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.get_recipe_by_id.return_value = SimpleNamespace(
            is_private=False,
            created_by_account=account_id
        )

        server.app.dependency_overrides[daos.get_comment_dao] = lambda: mock_dao
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: user

        client = TestClient(server.app)
        response = client.post(
            f"/api/recipes/{recipe_id}/comments",
            json={"comment_text": comment_text}
        )

        mock_dao.add_comment.assert_called_once_with(
            recipe_id,
            account_id,
            comment_text
        )

        if dao_result:
            assert response.status_code == 200
            assert response.json() == {
                "success": True,
                "message": ""
            }
        else:
            assert response.status_code == 500

    finally:
        server.app.dependency_overrides.pop(daos.get_comment_dao, None)
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user, None)


@pytest.mark.parametrize(
    "recipe_id, delete_result",
    [
        (1, True),
        (25, True),
        (100, False)
    ]
)
def test_delete_recipe(recipe_id, delete_result):
    try:
        client = TestClient(server.app)

        mock_recipe_dao = MagicMock()

        # Create the magic mock (delete_recipe_by_id is tested elsewhere)
        mock_recipe = MagicMock()
        mock_recipe.created_by_account = 1

        mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe
        mock_recipe_dao.delete_recipe_by_id.return_value = delete_result

        mock_user = MagicMock()
        mock_user.account_id = 1

        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

        # Call the method under test
        response = client.delete(f"/api/recipes/{recipe_id}")

        # Check the result
        assert response.status_code == 200
        assert response.json() == {
            "success": delete_result,
            "message": ""
        }

        mock_recipe_dao.get_recipe_by_id.assert_called_once_with(recipe_id)
        mock_recipe_dao.delete_recipe_by_id.assert_called_once_with(recipe_id)

    finally:  # clear the dependencies
        server.app.dependency_overrides.clear()

def test_delete_recipe_invalid_account():
    recipe_id = 1

    mock_recipe_dao = MagicMock()
    mock_recipe = MagicMock()
    mock_recipe.created_by_account = 25

    mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe

    mock_user = MagicMock()
    mock_user.account_id = 10

    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

    client = TestClient(server.app)

    try:
        response = client.delete(f"/api/recipes/{recipe_id}")

        assert response.status_code == 403

        mock_recipe_dao.get_recipe_by_id.assert_called_once_with(recipe_id)
        mock_recipe_dao.delete_recipe_by_id.assert_not_called()

    finally:
        server.app.dependency_overrides.clear()


@pytest.mark.parametrize(
    "comment_id, comment_text, edit_result",
    [
        (1, "Updated comment", True),
        (25, "Another updated comment", True),
        (100, "Comment doesn't exist", False)
    ]
)
def test_edit_comment(comment_id, comment_text, edit_result):
    try:
        mock_comment_dao = MagicMock()
        mock_recipe_dao = MagicMock()

        mock_comment = MagicMock()
        mock_comment.account_id = 1
        mock_comment.recipe_id = 10

        mock_comment_dao.get_comment.return_value = mock_comment
        mock_comment_dao.edit_comment.return_value = edit_result

        mock_recipe = MagicMock()
        mock_recipe.created_by_account = 1

        mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe

        mock_user = MagicMock()
        mock_user.account_id = 1

        server.app.dependency_overrides[daos.get_comment_dao] = (
                lambda: mock_comment_dao
            )
        server.app.dependency_overrides[daos.get_recipe_dao] = (
            lambda: mock_recipe_dao
        )
        server.app.dependency_overrides[
            session_auth.get_current_user
        ] = lambda: mock_user

        client = TestClient(server.app)
        response = client.put(
            f"/api/comments/{comment_id}",
            json={"comment_text": comment_text}
        )

        mock_comment_dao.edit_comment.assert_called_once_with(
            comment_id,
            comment_text
        )

        if edit_result:
            assert response.status_code == 200
            assert response.json() == {
                "success": True,
                "message": ""
            }
        else:
            assert response.status_code == 500

        if edit_result:
            mock_comment_dao.edit_comment.assert_called_once_with(
                comment_id, comment_text
            )

    finally:
        server.app.dependency_overrides.pop(daos.get_comment_dao, None)
        server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
        server.app.dependency_overrides.pop(session_auth.get_current_user, None)

def test_edit_comment_not_found():
    comment_id = 100

    mock_recipe_dao = MagicMock()

    mock_comment_dao = MagicMock()
    mock_comment_dao.get_comment.return_value = None

    mock_user = MagicMock()
    mock_user.account_id = 1

    mock_recipe = MagicMock()
    mock_recipe.created_by_account = 1

    mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe

    server.app.dependency_overrides[daos.get_comment_dao] = lambda: mock_comment_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user
    server.app.dependency_overrides[daos.get_recipe_dao] = (lambda: mock_recipe_dao)

    client = TestClient(server.app)

    try:
        response = client.put(
            f"/api/comments/{comment_id}",
            json={"comment_text": "Updated comment"}
        )

        assert response.status_code == 404

        mock_comment_dao.get_comment.assert_called_once_with(comment_id)
        mock_comment_dao.edit_comment.assert_not_called()

    finally:
        server.app.dependency_overrides.clear()

def test_edit_comment_invalid_account():
    comment_id = 100

    mock_recipe_dao = MagicMock()
    mock_comment_dao = MagicMock()

    mock_comment = MagicMock()
    mock_comment.account_id = 25
    mock_comment.recipe_id = 1

    mock_comment_dao.get_comment.return_value = mock_comment

    mock_user = MagicMock()
    mock_user.account_id = 1

    mock_recipe = MagicMock()
    mock_recipe.created_by_account = 1

    mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe

    server.app.dependency_overrides[daos.get_comment_dao] = lambda: mock_comment_dao
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

    client = TestClient(server.app)

    try:
        response = client.put(
            f"/api/comments/{comment_id}",
            json={"comment_text": "Updated comment"}
        )

        assert response.status_code == 403

        mock_comment_dao.get_comment.assert_called_once_with(comment_id)
        mock_recipe_dao.get_recipe_by_id.assert_not_called()
        mock_comment_dao.edit_comment.assert_not_called()

    finally:
        server.app.dependency_overrides.clear()


@pytest.mark.parametrize(
    "comment_id, delete_result",
    [
        (1, True),
        (25, True),
        (100, False)
    ]
)
def test_delete_comment(comment_id, delete_result):
    client = TestClient(server.app)

    mock_comment_dao = MagicMock()
    mock_recipe_dao = MagicMock()

    mock_comment = MagicMock()
    mock_comment.account_id = 1
    mock_comment.recipe_id = 10

    mock_comment_dao.get_comment.return_value = mock_comment
    mock_comment_dao.delete_comment.return_value = delete_result

    mock_recipe = MagicMock()
    mock_recipe.created_by_account = 1

    mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe

    mock_user = MagicMock()
    mock_user.account_id = 1

    # Override the DAO dependencies with our mocks
    server.app.dependency_overrides[daos.get_comment_dao] = (
                    lambda: mock_comment_dao
                )
    server.app.dependency_overrides[daos.get_recipe_dao] = (
        lambda: mock_recipe_dao
    )
    server.app.dependency_overrides[
        session_auth.get_current_user
    ] = lambda: mock_user
    
    try:
        response = client.delete(f"/api/comments/{comment_id}")

        # Check the API response
        if delete_result:
            assert response.status_code == 200
            assert response.json() == {
                "success": True,
                "message": ""
            }
        else:
            assert response.status_code == 500

        # Check the DAO was called with the correct comment ID
        if delete_result:
            mock_comment_dao.delete_comment.assert_called_once_with(
                comment_id
            )


    finally:
        # Always clear dependency overrides, even if an assertion fails
        server.app.dependency_overrides.clear()

def test_delete_comment_not_found():
    comment_id = 100

    mock_comment_dao = MagicMock()
    mock_comment_dao.get_comment.return_value = None

    mock_recipe_dao = MagicMock()

    mock_user = MagicMock()
    mock_user.account_id = 1

    server.app.dependency_overrides[daos.get_comment_dao] = lambda: mock_comment_dao
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

    client = TestClient(server.app)

    try:
        response = client.delete(f"/api/comments/{comment_id}")

        assert response.status_code == 404

        mock_comment_dao.get_comment.assert_called_once_with(comment_id)
        mock_comment_dao.delete_comment.assert_not_called()
        mock_recipe_dao.get_recipe_by_id.assert_not_called()

    finally:
        server.app.dependency_overrides.clear()

def test_delete_comment_forbidden():
    comment_id = 100

    mock_comment_dao = MagicMock()
    mock_comment = MagicMock()
    mock_comment.account_id = 2
    mock_comment.recipe_id = 42
    mock_comment_dao.get_comment.return_value = mock_comment

    mock_recipe_dao = MagicMock()

    mock_user = MagicMock()
    mock_user.account_id = 1

    server.app.dependency_overrides[daos.get_comment_dao] = lambda: mock_comment_dao
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

    client = TestClient(server.app)

    try:
        response = client.delete(f"/api/comments/{comment_id}")

        assert response.status_code == 403

        mock_comment_dao.get_comment.assert_called_once_with(comment_id)
        mock_recipe_dao.get_recipe_by_id.assert_not_called()
        mock_comment_dao.delete_comment.assert_not_called()

    finally:
        server.app.dependency_overrides.clear()

def test_update_recipe():
    recipe_id = 12
    account_id = 5
    existing_image = b"existing_image_data"

    client = TestClient(server.app)

    # Create the mock DAO
    mock_recipe_dao = MagicMock()
    mock_recipe_dao.get_recipe_by_id.return_value = SimpleNamespace(
        created_by_account=account_id,
        image_blob=existing_image
    )
    mock_recipe_dao.edit_recipe.return_value = recipe_id

    # Create the mock user
    mock_user = SimpleNamespace(account_id=account_id)

    # Override dependencies
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

    ingredients = [
        {
            "ingredient_name": "Chicken",
            "quantity": 100,
            "unit": "g",
            "sort_order": 1
        },
        {
            "ingredient_name": "Lettuce",
            "quantity": 50,
            "unit": "g",
            "sort_order": 2
        }
    ]

    steps = [
        {
            "step_number": 1,
            "instruction": "Cook the chicken"
        },
        {
            "step_number": 2,
            "instruction": "Wrap it"
        }
    ]

    try:
        response = client.put(
            f"/api/recipes/{recipe_id}/edit",
            data={
                "title_in": "Chicken Wrap",
                "is_private_in": "true",
                "ingredients_in": json.dumps(ingredients),
                "steps_in": json.dumps(steps)
            }
        )

        # Check the API response
        assert response.status_code == 200
        assert response.json() == recipe_id

        # Check the DAO retrieved the correct recipe
        mock_recipe_dao.get_recipe_by_id.assert_called_once_with(recipe_id)

        # Check the DAO was called with the correct recipe
        mock_recipe_dao.edit_recipe.assert_called_once()

        recipe, passed_recipe_id = mock_recipe_dao.edit_recipe.call_args.args

        assert passed_recipe_id == recipe_id
        assert recipe.title == "Chicken Wrap"
        assert recipe.is_private is True
        assert recipe.image_blob == existing_image

        assert len(recipe.ingredients) == 2
        assert recipe.ingredients[0].ingredient_name == "Chicken"
        assert recipe.ingredients[1].ingredient_name == "Lettuce"

        assert len(recipe.steps) == 2
        assert recipe.steps[0].instruction == "Cook the chicken"
        assert recipe.steps[1].instruction == "Wrap it"

    finally:
        # Always clear dependency overrides
        server.app.dependency_overrides.clear()

def test_update_recipe_forbidden():
    client = TestClient(server.app)
    # Set up the mocks
    mock_recipe_dao = MagicMock()

    mock_recipe = MagicMock()
    mock_recipe.created_by_account = 5

    mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe

    mock_user = MagicMock()
    mock_user.account_id = 10

    # Override dependencies
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

    try:
        response = client.put(
            "/api/recipes/19/edit",
            data={
                "title_in": "Updated Recipe",
                "is_private_in": "false",
                "ingredients_in": "[]",
                "steps_in": "[]"
            }
        )

        # Assert the response
        assert response.status_code == 403

        # Assert the recipe was retrieved
        mock_recipe_dao.get_recipe_by_id.assert_called_once_with(19)

        # Assert the recipe wasn't updated
        mock_recipe_dao.edit_recipe.assert_not_called()

    finally:
        server.app.dependency_overrides.clear()

def test_update_recipe_with_image():
    try:
        client = TestClient(server.app)
        recipe_id = 19
        account_id = 5

        # Set up the mocks
        mock_recipe_dao = MagicMock()

        mock_recipe = MagicMock()
        mock_recipe.created_by_account = account_id
        mock_recipe.image_blob = b"old_image"

        mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe
        mock_recipe_dao.edit_recipe.return_value = recipe_id

        mock_user = MagicMock()
        mock_user.account_id = account_id

        # Override dependencies
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user


        response = client.put(
            f"/api/recipes/{recipe_id}/edit",
            data={
                "title_in": "Updated Recipe",
                "is_private_in": "false",
                "ingredients_in": "[]",
                "steps_in": "[]"
            },
            files={
                "image_in": ("test.jpg", b"new_image", "image/jpeg")
            }
        )

        # Assert behaviour is as expected
        assert response.status_code == 200

        updated_recipe = mock_recipe_dao.edit_recipe.call_args[0][0]

        assert updated_recipe.image_blob == b"new_image"
        mock_recipe_dao.edit_recipe.assert_called_once()

    finally:
        server.app.dependency_overrides.clear()

def test_update_recipe_invalid_details():
    try:
        client = TestClient(server.app)
        recipe_id = 19
        account_id = 5

        # Set up the mocks
        mock_recipe_dao = MagicMock()

        mock_recipe = MagicMock()
        mock_recipe.created_by_account = account_id
        mock_recipe.image_blob = b"old_image"

        mock_recipe_dao.get_recipe_by_id.return_value = mock_recipe
        mock_recipe_dao.edit_recipe.side_effect = Exception("Invalid recipe")

        mock_user = MagicMock()
        mock_user.account_id = account_id

        # Override dependencies
        server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
        server.app.dependency_overrides[session_auth.get_current_user] = lambda: mock_user

        response = client.put(
            f"/api/recipes/{recipe_id}/edit",
            data={
                "title_in": "Updated Recipe",
                "is_private_in": "false",
                "ingredients_in": "[]",
                "steps_in": "[]"
            }
        )

        # Assert behaviour is as expected
        assert response.status_code ==  404

        mock_recipe_dao.get_recipe_by_id.assert_called_once_with(recipe_id)
        mock_recipe_dao.edit_recipe.assert_called_once()

    finally:
        server.app.dependency_overrides.clear()


def test_get_all_recipes():
    # Define the test return value

    image = base64.b64encode(b"SeCrEtEnCoDeDwRaP").decode("utf-8")
    test_recipes = [
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "title": "Wow! Really Awesome Purrito",
            "image": image,
            "is_private": False,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 5,
            "title": "Caesar and Desist!",
            "image": image,
            "is_private": False,
            "username": "lanadelrey2",
        }
    ]

    # Create the client
    client = TestClient(server.app)

    # Mock the method get_recipe_by_id (it is already tested in test_get_recipe_by_id)
    mock_recipe_dao = MagicMock()
    mock_recipe_dao.get_all_public_recipes.return_value = test_recipes
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao

    # Check the response is OK
    response = client.get(f"/api/recipes")

    assert response.status_code == 200
    assert response.json() == test_recipes
    mock_recipe_dao.get_all_public_recipes.assert_called_once()
    server.app.dependency_overrides.pop(daos.get_recipe_dao, None)

def test_get_all_user_recipes():
    # Define the test return value

    image = base64.b64encode(b"SeCrEtEnCoDeDwRaP").decode("utf-8")
    test_recipes = [
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "title": "Wow! Really Awesome Purrito",
            "image": image,
            "is_private": False,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "title": "Caesar and Desist!",
            "image": image,
            "is_private": False,
            "username": "aidanwilliams67",
        }
    ]

    # Create the client
    client = TestClient(server.app)

    # Mock the method get_recipe_by_id (it is already tested in test_get_recipe_by_id)
    mock_recipe_dao = MagicMock()
    mock_recipe_dao.get_all_user_recipes.return_value = test_recipes
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: User(account_id=10,username="aidanwilliams67", password_hash="PASSWORDHASH", pfp_blob=b"SeCrEtEnCoDeDwRaP", created_at=datetime(2026, 11, 11, 14, 30, 0), dark_mode=False, units="g")

    # Check the response is OK
    response = client.get(f"/api/user/recipes")

    assert response.status_code == 200
    assert response.json() == test_recipes
    mock_recipe_dao.get_all_user_recipes.assert_called_once()
    server.app.dependency_overrides.pop(daos.get_recipe_dao, None)


def test_get_all_user_favourite_recipes():
    # Define the test return value

    image = base64.b64encode(b"SeCrEtEnCoDeDwRaP").decode("utf-8")
    test_recipes = [
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "title": "Wow! Really Awesome Purrito",
            "image": image,
            "is_private": False,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "title": "Caesar and Desist!",
            "image": image,
            "is_private": False,
            "username": "aidanwilliams67",
        }
    ]

    # Create the client
    client = TestClient(server.app)

    # Mock the method get_recipe_by_id (it is already tested in test_get_recipe_by_id)
    mock_recipe_dao = MagicMock()
    mock_recipe_dao.get_users_favourite_recipes.return_value = test_recipes
    server.app.dependency_overrides[daos.get_recipe_dao] = lambda: mock_recipe_dao
    server.app.dependency_overrides[session_auth.get_current_user] = lambda: User(account_id=10,
                                                                                  username="aidanwilliams67",
                                                                                  password_hash="PASSWORDHASH",
                                                                                  pfp_blob=b"SeCrEtEnCoDeDwRaP",
                                                                                  created_at=datetime(2026, 11, 11,
                                                                                                      14, 30, 0),
                                                                                  dark_mode=False, units="g")

    # Check the response is OK
    response = client.get(f"/api/user/favourite/recipes")

    assert response.status_code == 200
    assert response.json() == test_recipes
    mock_recipe_dao.get_users_favourite_recipes.assert_called_once()
    server.app.dependency_overrides.pop(daos.get_recipe_dao, None)
    

def test_create_recipe():
    try:
        account_id = 67
        expected_recipe_id = 20

        user = User(
            account_id=account_id,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.create_recipe.return_value = expected_recipe_id

        server.app.dependency_overrides[
            session_auth.get_current_user
        ] = lambda: user

        server.app.dependency_overrides[
            daos.get_recipe_dao
        ] = lambda: mock_recipe_dao

        client = TestClient(server.app)

        response = client.post(
            "/api/create-recipe",
            data={
                "title_in": "Yummy Wrap",
                "is_private_in": "false",
                "ingredients_in": json.dumps([
                    {
                        "ingredient_name": "Chicken",
                        "quantity": 200,
                        "unit": "g",
                        "sort_order": 1
                    }
                ]),
                "steps_in": json.dumps([
                    {
                        "step_number": 1,
                        "instruction": "Cook the chicken."
                    },
                    {
                        "step_number": 2,
                        "instruction": "Wrap it up!"
                    }
                ])
            },
            files={
                "image_in": (
                    "recipe.jpg",
                    b"fake-recipe-picture",
                    "image/jpeg"
                )
            }
        )

        assert response.status_code == 200
        assert response.json() == expected_recipe_id

        mock_recipe_dao.create_recipe.assert_called_once()

        recipe, passed_account_id = mock_recipe_dao.create_recipe.call_args[0]

        assert passed_account_id == account_id
        assert recipe.title == "Yummy Wrap"
        assert recipe.image_blob == b"fake-recipe-picture"
        assert recipe.is_private is False

        assert len(recipe.ingredients) == 1
        assert recipe.ingredients[0].ingredient_name == "Chicken"

        assert len(recipe.steps) == 2
        assert recipe.steps[0].instruction == "Cook the chicken."
        assert recipe.steps[1].instruction == "Wrap it up!"

    finally:
        server.app.dependency_overrides.clear()

def test_create_recipe_invalid_details():
    try:
        user = User(
            account_id=67,
            username="TestUser",
            password_hash="",
            pfp_blob=None,
            created_at=datetime.now(),
            dark_mode=False,
            units="Imperial"
        )

        mock_recipe_dao = MagicMock()
        mock_recipe_dao.create_recipe.side_effect = Exception("Invalid recipe")

        server.app.dependency_overrides[
            session_auth.get_current_user
        ] = lambda: user

        server.app.dependency_overrides[
            daos.get_recipe_dao
        ] = lambda: mock_recipe_dao

        client = TestClient(server.app)

        response = client.post(
            "/api/create-recipe",
            data={
                "title_in": "Invalid Recipe",
                "is_private_in": "false",
                "ingredients_in": json.dumps([]),
                "steps_in": json.dumps([])
            }
        )

        assert response.status_code == server.http_exceptions.INVALID_RECIPE_DETAILS.status_code

        mock_recipe_dao.create_recipe.assert_called_once()

    finally:
        server.app.dependency_overrides.clear()
    
@pytest.mark.parametrize(
    "user, units, query",
    [
        (User(1, "username", "passHash", None, datetime.now(), False, "imperial"), "imperial", {}),
        (None, "metric", {}),
        (User(1, "username", "passHash", None, datetime.now(), False, "metric"), "imperial", {"unit_type": "imperial"})
    ]
)
def test_get_measurement_options(user, units, query):
    try:
        client = TestClient(server.app)
        expected_meas_options = [
            MeasurementUnitResponse(1, "g"),
            MeasurementUnitResponse(2, "ml"),
            MeasurementUnitResponse(3, " ")
        ]
        expected_meas_options_json = [
            asdict(option) for option in expected_meas_options
        ]

        # Setup Mocks
        
        mock_dao = MagicMock()
        mock_dao.get_measurement_options.return_value = expected_meas_options

        server.app.dependency_overrides[
            session_auth.get_current_user_or_guest
        ] = lambda: user
        server.app.dependency_overrides[
            daos.get_measurement_unit_dao
        ] = lambda: mock_dao

        # Execute method under test
        response = client.get(
            "/api/measurement-options",
            params=query
        )

        # Assert behaviour is as expected
        mock_dao.get_measurement_options.assert_called_once_with(units)
        assert response.status_code == 200
        assert response.json() == expected_meas_options_json

    finally:
        server.app.dependency_overrides.clear()

def test_response_validation_exception_handler():
    try:
        @server.app.get("/test-response-validation")
        def test_route():
            raise ResponseValidationError(
                errors=[],
                body={}
            )

        client = TestClient(server.app, raise_server_exceptions=False)

        response = client.get("/test-response-validation")

        assert response.status_code == 500
        assert response.json() == {
            "detail": "An unexpected error occurred."
        }

    finally:
        server.app.router.routes = [
            route for route in server.app.router.routes
            if getattr(route, "path", None) != "/test-response-validation"
        ]

def test_general_exception_handler():
    try:
        @server.app.get("/test-general-exception")
        def test_route():
            raise Exception("Unexpected error")

        client = TestClient(server.app, raise_server_exceptions=False)

        response = client.get("/test-general-exception")

        assert response.status_code == 500
        assert response.json() == {
            "detail": "An unexpected error occurred."
        }

    finally:
        server.app.router.routes = [
            route for route in server.app.router.routes
            if getattr(route, "path", None) != "/test-general-exception"
        ]

def test_health():
    client = TestClient(server.app)

    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
