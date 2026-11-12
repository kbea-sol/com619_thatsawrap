import base64
from datetime import datetime
from dataclasses import asdict
from fastapi.testclient import TestClient

from src.dao import daos
from src.controller.login_controller import LoginController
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