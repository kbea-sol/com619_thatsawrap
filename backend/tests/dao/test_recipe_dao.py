from src.dao.daos import RecipeDao
from src.models.ingredient import Ingredient
from src.models.recipe import Recipe
from src.models.comment import Comment
from src.models.step import Step
from tests.fakes.fake_database import FakeDatabase
from datetime import datetime

def test_get_recipe_by_id():

    # Define the expected recipe to be returned
    recipe_id = 13

    # How many likes the recipe has
    expected_nb_likes = (3,)

    # The fields in the recipe table
    expected_recipe = {
        "recipe_id" : recipe_id,
        "created_by_account" : 10,
        "title" : "Wow! Really Awesome Purrito",
        "image" : b"SeCrEtEnCoDeDwRaP",
        "is_private" : False
    }

    # All comments on the recipe
    expected_comments = [
        {
            "comment_id" : 2,
            "recipe_id" : recipe_id,
            "account_username" : "aidanwilliams67",
            "comment_text" : "Wraparound Formatting",
            "created_at" : datetime(2026, 10, 31, 13, 30, 0)
        },
        {
            "comment_id" : 63,
            "recipe_id" : recipe_id,
            "account_username" : "lanadelrey2",
            "comment_text" : "Wraparound Coat",
            "created_at" : datetime(2024, 10, 31, 13, 30, 0)
        },
    ]
    comment_tuples = [tuple(comment.values()) for comment in expected_comments]

    # All ingredients in the recipe
    expected_ingredients = [
        {
            "ingredient_id" : 5,
            "name" : "flour",
            "quantity" : 500,
            "sort_order" : 1,
            "measurement_id" : 1,
        },
        {
            "ingredient_id" : 666,
            "name" : "wrap",
            "quantity" : 2,
            "sort_order" : 3,
            "measurement_id" : 2,
        },
    ]
    ingredient_tuples = [tuple(ingredient.values()) for ingredient in expected_ingredients]

    # All steps in the recipe
    expected_steps = [
        {
            "step_number" : 2,
            "instruction" : "Enjoy"
        },
        {
            "step_number" : 1,
            "instruction" : "Order a mexigo"
        },
    ]
    step_tuples = [tuple(step.values()) for step in expected_steps]

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()
    expected_fetchone_rtn_values = [
        tuple(expected_recipe.values()), expected_nb_likes
    ]
    expected_fetchall_rtn_values = [
        comment_tuples, ingredient_tuples, step_tuples
    ]
    db.mock_fetchone(expected_fetchone_rtn_values, True)
    db.mock_fetchall(expected_fetchall_rtn_values, True)

    dao = RecipeDao(db.get_connection())

    actual_recipe = dao.get_recipe_by_id(recipe_id)

    expected_recipe = Recipe(
        *expected_recipe.values(),
        [Comment(*comment) for comment in comment_tuples],
        [Ingredient(*ingredient) for ingredient in ingredient_tuples],
        [Step(*step) for step in step_tuples],
        expected_nb_likes[0]
    )

    assert actual_recipe == expected_recipe


def test_get_all_recipes():

    # create dummy recipe return

    recipes = [
        {
            "recipe_id" : 1,
            "created_by_account" : 10,
            "title" : "Wow! Really Awesome Purrito",
            "image" : b"SeCrEtEnCoDeDwRaP",
            "is_private" : False,
            "username" : "aidanwilliams67",
        },
        {
            "recipe_id" : 2,
            "created_by_account" : 5,
            "title" : "Caesar and Desist!",
            "image" : b"SeCrEtEnCoDeDwRaP",
            "is_private" : False,
            "username" : "lanadelrey2",
        }
    ]
    recipe_tuples = [tuple(recipe.values()) for recipe in recipes]

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchall_rtn_values = [
        recipe_tuples
    ]
    db.mock_fetchall(expected_fetchall_rtn_values, True)

    dao = RecipeDao(db.get_connection())

    actual_recipes = dao.get_all_public_recipes()
    
    expected_recipes = [
        {
            "recipe_id": 1,
            "recipe_account_id": 10,
            "recipe_title": "Wow! Really Awesome Purrito",
            "recipe_image_blob": b"SeCrEtEnCoDeDwRaP",
            "recipe_is_private": False,
            "username": "aidanwilliams67"
        },
        {
            "recipe_id": 2,
            "recipe_account_id": 5,
            "recipe_title": "Caesar and Desist!",
            "recipe_image_blob": b"SeCrEtEnCoDeDwRaP",
            "recipe_is_private": False,
            "username": "lanadelrey2"
        }
    ]

    assert actual_recipes == expected_recipes


def test_get_all_recipes_no_recipes_exist():
    recipes = None

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchall_rtn_values = None
    db.mock_fetchall(expected_fetchall_rtn_values, False)

    dao = RecipeDao(db.get_connection())

    actual_recipes = dao.get_all_public_recipes()

    expected_recipes = None

    assert actual_recipes == expected_recipes


def test_get_all_user_recipes():
    # create dummy recipe return

    recipes = [
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "title": "Wow! Really Awesome Purrito",
            "image": b"SeCrEtEnCoDeDwRaP",
            "is_private": False,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "title": "Caesar and Desist!",
            "image": b"SeCrEtEnCoDeDwRaP",
            "is_private": False,
            "username": "aidanwilliams67",
        }
    ]
    recipe_tuples = [tuple(recipe.values()) for recipe in recipes]

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchall_rtn_values = [
        recipe_tuples
    ]
    db.mock_fetchall(expected_fetchall_rtn_values, True)

    dao = RecipeDao(db.get_connection())

    actual_recipes = dao.get_all_user_recipes(10)

    expected_recipes = [
        {
            "recipe_id": 1,
            "recipe_account_id": 10,
            "recipe_title": "Wow! Really Awesome Purrito",
            "recipe_image_blob": b"SeCrEtEnCoDeDwRaP",
            "recipe_is_private": False,
            "username": "aidanwilliams67"
        },
        {
            "recipe_id": 2,
            "recipe_account_id": 10,
            "recipe_title": "Caesar and Desist!",
            "recipe_image_blob": b"SeCrEtEnCoDeDwRaP",
            "recipe_is_private": False,
            "username": "aidanwilliams67"
        }
    ]

    assert actual_recipes == expected_recipes


def test_get_all_user_recipes_no_recipes_exist():
    recipes = None

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchall_rtn_values = None
    db.mock_fetchall(expected_fetchall_rtn_values, False)

    dao = RecipeDao(db.get_connection())

    actual_recipes = dao.get_all_user_recipes(10)

    expected_recipes = None

    assert actual_recipes == expected_recipes


def test_get_all_favourite_user_recipes():
    # create dummy recipe return

    recipes = [
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "title": "Wow! Really Awesome Purrito",
            "image": b"SeCrEtEnCoDeDwRaP",
            "is_private": False,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 5,
            "title": "Caesar and Desist!",
            "image": b"SeCrEtEnCoDeDwRaP",
            "is_private": False,
            "username": "lanadelrey2",
        }
    ]
    recipe_tuples = [tuple(recipe.values()) for recipe in recipes]

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchall_rtn_values = [
        recipe_tuples
    ]
    db.mock_fetchall(expected_fetchall_rtn_values, True)

    dao = RecipeDao(db.get_connection())

    actual_recipes = dao.get_users_favourite_recipes(10)

    expected_recipes = [
        {
            "recipe_id": 1,
            "recipe_account_id": 10,
            "recipe_title": "Wow! Really Awesome Purrito",
            "recipe_image_blob": b"SeCrEtEnCoDeDwRaP",
            "recipe_is_private": False,
            "recipe_author_username": "aidanwilliams67"
        },
        {
            "recipe_id": 2,
            "recipe_account_id": 5,
            "recipe_title": "Caesar and Desist!",
            "recipe_image_blob": b"SeCrEtEnCoDeDwRaP",
            "recipe_is_private": False,
            "recipe_author_username": "lanadelrey2"
        }
    ]

    assert actual_recipes == expected_recipes


def test_get_all_user_default_recipes_no_recipes_exist():
    recipes = None

    # Create the database stub, and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchall_rtn_values = None
    db.mock_fetchall(expected_fetchall_rtn_values, False)

    dao = RecipeDao(db.get_connection())

    actual_recipes = dao.get_users_favourite_recipes(10)

    expected_recipes = None

    assert actual_recipes == expected_recipes