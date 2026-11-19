import pytest
from datetime import datetime

from src.dao.daos import RecipeDao
from src.models.ingredient import Ingredient
from src.models.recipe import Recipe
from src.models.comment import Comment
from src.models.step import Step
from tests.fakes.fake_database import FakeDatabase


def test_get_recipe_by_id():

    # Define the expected recipe to be returned
    recipe_id = 13

    # How many likes the recipe has
    expected_nb_likes = (3,)

    # The fields in the recipe table
    expected_recipe = {
        "recipe_id": recipe_id,
        "created_by_account": 10,
        "title": "Wow! Really Awesome Purrito",
        "image": b"SeCrEtEnCoDeDwRaP",
        "is_private": False
    }

    # All comments on the recipe
    expected_comments = [
        {
            "comment_id": 2,
            "recipe_id": recipe_id,
            "account_username": "aidanwilliams67",
            "comment_text": "Wraparound Formatting",
            "created_at": datetime(2026, 10, 31, 13, 30, 0)
        },
        {
            "comment_id": 63,
            "recipe_id": recipe_id,
            "account_username": "lanadelrey2",
            "comment_text": "Wraparound Coat",
            "created_at": datetime(2024, 10, 31, 13, 30, 0)
        },
    ]

    comment_tuples = [
        tuple(comment.values()) for comment in expected_comments
    ]

    # All ingredients in the recipe
    expected_ingredients = [
        {
            "ingredient_id": 5,
            "ingredient_name": "flour",
            "sort_order": 1,
            "metric_unit": "g",
            "imperial_unit": "oz",
            "metric_quantity": 500,
            "imperial_quantity": 18,
        },
        {
            "ingredient_id": 666,
            "ingredient_name": "wrap",
            "sort_order": 3,
            "metric_unit": "",
            "imperial_unit": "",
            "metric_quantity": 2,
            "imperial_quantity": 2,
        },
    ]

    ingredient_tuples = [
        (
            ingredient["ingredient_id"],
            ingredient["ingredient_name"],
            ingredient["sort_order"],
            ingredient["metric_unit"],
            ingredient["imperial_unit"],
            ingredient["metric_quantity"],
            ingredient["imperial_quantity"],
        )
        for ingredient in expected_ingredients
    ]

    # All steps in the recipe
    expected_steps = [
        {
            "step_number": 2,
            "instruction": "Enjoy"
        },
        {
            "step_number": 1,
            "instruction": "Order a mexigo"
        },
    ]

    step_tuples = [
        tuple(step.values()) for step in expected_steps
    ]

    # Create the database stub and add the correct values for the expected calls
    db = FakeDatabase()

    expected_fetchone_rtn_values = [
        tuple(expected_recipe.values()),
        expected_nb_likes
    ]

    expected_fetchall_rtn_values = [
        comment_tuples,
        ingredient_tuples,
        step_tuples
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
@pytest.mark.parametrize(
    "rowcount, expected_result",
    [
        (1, True),
        (3, True),
        (0, False)
    ]
)
def test_delete_recipe_by_id(rowcount, expected_result):
    fake_db = FakeDatabase()
    fake_db.mock_rowcount(rowcount)

    recipe_dao = RecipeDao(fake_db.get_connection())

    # Delete the recipe
    result = recipe_dao.delete_recipe_by_id(1)

    # Check the SQL query and parameters
    fake_db.connection.execute.assert_called_once_with(
        """
                DELETE FROM recipe
                WHERE recipe_id = %s;
                """,
        (1,)
    )

    # Check the transaction was committed
    fake_db.connection.commit.assert_called_once()

    # Check the returned result
    assert result is expected_result


def test_delete_recipe_by_id_database_error():
    fake_db = FakeDatabase()
    fake_db.connection.execute.side_effect = Exception("Database error")

    recipe_dao = RecipeDao(fake_db.get_connection())

    # Attempt to delete the recipe and check the exception is raised
    with pytest.raises(Exception, match="Database error"):
        recipe_dao.delete_recipe_by_id(1)

    # Check the transaction was rolled back
    fake_db.connection.rollback.assert_called_once()

    # Check no commit occurred
    fake_db.connection.commit.assert_not_called()
