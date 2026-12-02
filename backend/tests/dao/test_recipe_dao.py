import pytest
from datetime import datetime
from unittest.mock import MagicMock, call

from src.dao.daos import RecipeDao
from src.models.ingredient import Ingredient
from src.models.recipe import Recipe
from src.models.comment import Comment
from src.models.requests.recipe_request import RecipeRequest
from src.models.requests.ingredient_request import IngredientRequest
from src.models.step import Step
from src.models.requests.recipe_request import RecipeRequest
from src.models.requests.ingredient_request import IngredientRequest
from tests.fakes.fake_database import FakeDatabase


def test_get_recipe_by_id():

    # Define the expected recipe to be returned
    recipe_id = 13
    #and account id
    account_id = 2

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
            "account_id": account_id,
            "account_username": "aidanwilliams67",
            "comment_text": "Wraparound Formatting",
            "created_at": datetime(2026, 10, 31, 13, 30, 0)
        },
        {
            "comment_id": 63,
            "recipe_id": recipe_id,
            "account_id": account_id,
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

def test_add_ingredient_to_recipe():
    recipe_id = 30
    ingredient_id = 12
    metric_quantity = 200
    sort_order = 3

    db = FakeDatabase()
    db.mock_execute((None))

    dao = RecipeDao(db.get_connection())
    dao.add_ingredient_to_recipe(recipe_id, ingredient_id, metric_quantity, sort_order)

    db.connection.execute.assert_called_once_with(
    """
                INSERT INTO recipe_ingredient (recipe_id, ingredient_id, metric_quantity, sort_order)
                VALUES (%s, %s, %s, %s)
                """,
    (recipe_id, ingredient_id, metric_quantity, sort_order)
)

def test_create_recipe():
    created_by_account_id = 67
    recipe_request = RecipeRequest(
        "Yummy Wrap",
        b"fake-recipe-picture",
        False,
        [
            IngredientRequest("Chicken", 200, "g", 1),
            IngredientRequest("Tortilla", 50, "g", 2)
        ],
        [
            Step(1, "Cook the chicken."),
            Step(2, "Wrap it up!")
        ]
    )
    expected_recipe_id = 20
    test_measurement_id = 0
    test_ingredients = [1, 2]
    test_metric_quantity = 100

    db = FakeDatabase()
    db.mock_fetchone((expected_recipe_id,))

    dao = RecipeDao(db.get_connection())

    dao.measurement_unit_dao = MagicMock()
    dao.ingredientDao = MagicMock()
    dao.stepDao = MagicMock()

    dao.measurement_unit_dao.get_measurement_id.return_value = test_measurement_id
    dao.ingredientDao.get_or_create_ingredient.side_effect = test_ingredients
    dao.measurement_unit_dao.get_conversion_to_metric.return_value = test_metric_quantity

    recipe_id = dao.create_recipe(recipe_request, created_by_account_id)

    db.connection.execute.assert_any_call(
        """
                INSERT INTO recipe (created_by_account, title, recipe_image, is_private)
                VALUES (%s, %s, %s, %s)
                RETURNING recipe_id
                """,
        (
            created_by_account_id,
            recipe_request.title,
            recipe_request.image_blob,
            recipe_request.is_private
        )
    )
    db.connection.commit.assert_called_once_with()

    dao.measurement_unit_dao.get_measurement_id.assert_has_calls([
        call(recipe_request.ingredients[0].unit),
        call(recipe_request.ingredients[1].unit),
    ], any_order=False)

    dao.ingredientDao.get_or_create_ingredient.assert_has_calls([
        call(recipe_request.ingredients[0].ingredient_name, test_measurement_id),
        call(recipe_request.ingredients[1].ingredient_name, test_measurement_id),
    ], any_order=False)

    dao.measurement_unit_dao.get_conversion_to_metric.assert_has_calls([
        call(recipe_request.ingredients[0].unit),
        call(recipe_request.ingredients[1].unit),
    ], any_order=False)

    dao.stepDao.add_step_to_recipe.assert_has_calls([
        call(expected_recipe_id, recipe_request.steps[0]),
        call(expected_recipe_id, recipe_request.steps[1]),
    ], any_order=False)

    assert recipe_id == expected_recipe_id

def test_remove_all_ingredient_from_recipe():
    recipe_id = 19
    
    # Set up the FakeDatabase
    db = FakeDatabase()
    db.mock_rowcount(1)

    # Create the DAO
    dao = RecipeDao(db.get_connection())

    # Execute the method under test
    dao.remove_all_ingredients_from_recipe(recipe_id)

    # Assert the behaviour is as expected
    db.connection.execute.assert_called_once_with(
        "DELETE FROM recipe_ingredient WHERE recipe_id = %s",
        (recipe_id,)
    )


def test_create_recipe_handles_float_quantities():
    recipe_request = RecipeRequest(
        "Float Recipe",
        None,
        False,
        [
            IngredientRequest("Flour", 12.5, "g", 1),
            IngredientRequest("Milk", 2.75, "ml", 2)
        ],
        []
    )

    expected_recipe_id = 20

    db = FakeDatabase()
    db.mock_fetchone((expected_recipe_id,))

    dao = RecipeDao(db.get_connection())

    dao.measurement_unit_dao = MagicMock()
    dao.ingredientDao = MagicMock()
    dao.stepDao = MagicMock()
    dao.add_ingredient_to_recipe = MagicMock()

    dao.measurement_unit_dao.get_measurement_id.side_effect = [1, 2]
    dao.ingredientDao.get_or_create_ingredient.side_effect = [10, 11]

    #return these values on successive calls
    dao.measurement_unit_dao.get_conversion_to_metric.side_effect = [
        0.453592,
        0.001
    ]

    recipe_id = dao.create_recipe(recipe_request, 67)

    calls = dao.add_ingredient_to_recipe.call_args_list

    #check that conversion is applied successfully between the two float values (original value and conversion ratio). Allow for approximation
    assert calls[0].args == (
        expected_recipe_id, 10, pytest.approx(12.5 * 0.453592), 1
    )

    assert calls[1].args == (
        expected_recipe_id, 11, pytest.approx(2.75 * 0.001), 2
    )

    assert recipe_id == expected_recipe_id


def test_edit_recipe():
    recipe_id = 12

    recipe_request = RecipeRequest(
        title="testTitle",
        image_blob=None,
        is_private=True,
        ingredients=[
            IngredientRequest(
                ingredient_name="ingredient1",
                quantity=10,
                unit="g",
                sort_order=1,
            ),
            IngredientRequest(
                ingredient_name="ingredient2",
                quantity=20,
                unit="ml",
                sort_order=2,
            )
        ],
        steps=[
            Step(
                step_number=1,
                instruction="Fill It",
            ),
            Step(
                step_number=2,
                instruction="Wrap It"
            )
        ]
    )

    # Set up fake database
    db = FakeDatabase()
    db.mock_fetchone((recipe_id,))
    
    # Create the DAO
    dao = RecipeDao(db.get_connection())

    # Set up the MagicMock
    mock = MagicMock()
    dao.measurement_unit_dao = mock
    dao.ingredientDao = mock
    dao.stepDao = mock

    remove_all_ingredients_from_recipe_mock = MagicMock()
    dao.remove_all_ingredients_from_recipe =  remove_all_ingredients_from_recipe_mock
    mock.get_measurement_id.side_effect = [1, 2]
    mock.get_or_create_ingredient.side_effect = [1, 2]
    mock.get_conversion_to_metric.side_effect = [1,5]
    add_ingredient_to_recipe_mock = MagicMock()
    dao.add_ingredient_to_recipe = add_ingredient_to_recipe_mock
    mock.remove_all_steps_from_recipe.return_value = None
    mock.add_step_to_recipe.return_value = None
    

    # Execute the method under test
    dao.edit_recipe(recipe_request, recipe_id)

    # Assert the results are as expected
    remove_all_ingredients_from_recipe_mock.assert_called_once()
    mock.get_measurement_id.assert_has_calls([
        call(recipe_request.ingredients[0].unit),
        call(recipe_request.ingredients[1].unit)
    ], any_order=False)
    mock.get_or_create_ingredient.assert_has_calls([
        call(recipe_request.ingredients[0].ingredient_name, 1),
        call(recipe_request.ingredients[1].ingredient_name, 2)
    ], any_order=False)
    mock.get_conversion_to_metric.assert_has_calls([
        call(recipe_request.ingredients[0].unit),
        call(recipe_request.ingredients[1].unit)
    ], any_order=False)
    add_ingredient_to_recipe_mock.assert_has_calls([
        call(recipe_id, 1, recipe_request.ingredients[0].quantity*1, recipe_request.ingredients[0].sort_order),
        call(recipe_id, 2, recipe_request.ingredients[1].quantity*5, recipe_request.ingredients[1].sort_order)
    ], any_order=False)
    mock.remove_all_steps_from_recipe.assert_called_once_with(recipe_id)
    mock.add_step_to_recipe.assert_has_calls([
        call(recipe_id, recipe_request.steps[0]),
        call(recipe_id, recipe_request.steps[1])
    ], any_order=False)


def test_edit_recipe_handles_float_quantities():
    recipe_id = 12

    recipe_request = RecipeRequest(
        title="Float Recipe",
        image_blob=None,
        is_private=True,
        ingredients=[
            IngredientRequest("Flour", 12.5, "g", 1),
            IngredientRequest("Milk", 2.75, "ml", 2)
        ],
        steps=[]
    )

    db = FakeDatabase()
    db.mock_fetchone((recipe_id,))

    dao = RecipeDao(db.get_connection())

    mock = MagicMock()
    dao.measurement_unit_dao = mock
    dao.ingredientDao = mock
    dao.stepDao = mock

    dao.remove_all_ingredients_from_recipe = MagicMock()
    dao.add_ingredient_to_recipe = MagicMock()

    #return these values on successive calls
    mock.get_measurement_id.side_effect = [1, 2]
    mock.get_or_create_ingredient.side_effect = [10, 11]
    mock.get_conversion_to_metric.side_effect = [
        0.453592,
        0.001
    ]

    dao.edit_recipe(recipe_request, recipe_id)

    calls = dao.add_ingredient_to_recipe.call_args_list

    #check that conversion is applied successfully between the two float values (original value and conversion ratio). Allow for approximation
    assert calls[0].args == (
        recipe_id, 10, pytest.approx(12.5 * 0.453592), 1
    )

    assert calls[1].args == (
        recipe_id, 11, pytest.approx(2.75 * 0.001), 2
    )
