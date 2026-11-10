from src.dao.ingredient_dao import Ingredient, IngredientDao
from tests.fakes.fake_database import FakeDatabase

def test_get_ingredients_for_recipe_successful():
    # Define the expected values
    recipe_id = 5
    expected_ingredients = [
        {
            "ingredient_id" : 5,
            "ingredient_name" : "flour",
            "quantity" : 500,
            "sort_order" : 1,
            "metric_unit" : "g",
            "imperial_unit" : "oz",
        },
        {
            "ingredient_id" : 666,
            "ingredient_name" : "wrap",
            "quantity" : 2,
            "sort_order" : 3,
            "metric_unit" : "",
            "imperial_unit" : "",
        },
    ]
    ingredient_tuples = [tuple(ingredient.values()) for ingredient in expected_ingredients]

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchall(ingredient_tuples)

    # Execute the method under test
    dao = IngredientDao(db.get_connection())
    actual_ingredients = dao.get_ingredients_for_recipe(recipe_id)

    # Check the results
    db._cursor.fetchall.assert_called_once()
    index = 0
    for ingredient in actual_ingredients:
        assert ingredient == Ingredient(**expected_ingredients[index])
        index+=1


def test_get_ingredients_for_recipe_none():
    # Define the expected values
    recipe_id = 5
    expected_ingredients = []

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchall(None)

    # Execute the method under test
    dao = IngredientDao(db.get_connection())
    actual_ingredients = dao.get_ingredients_for_recipe(recipe_id)

    # Check the results
    db._cursor.fetchall.assert_called_once()
    assert actual_ingredients == expected_ingredients