from src.dao.ingredient_dao import Ingredient, IngredientDao
from tests.fakes.fake_database import FakeDatabase


def test_get_ingredients_for_recipe_successful():
    # Define the expected values
    recipe_id = 5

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

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchall(ingredient_tuples)

    # Execute the method under test
    dao = IngredientDao(db.get_connection())
    actual_ingredients = dao.get_ingredients_for_recipe(recipe_id)

    # Check the results
    db._cursor.fetchall.assert_called_once()

    db.connection.execute.assert_called_once()
    query, params = db.connection.execute.call_args.args
    assert "FROM recipe_ingredients_view" in query
    assert "WHERE recipe_id = %s" in query
    assert "ORDER BY sort_order" in query
    assert params == (recipe_id,)

    assert actual_ingredients == [
        Ingredient(**ingredient)
        for ingredient in expected_ingredients
    ]


def test_get_ingredients_for_recipe_none():
    # Define the expected values
    recipe_id = 5

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchall([])

    # Execute the method under test
    dao = IngredientDao(db.get_connection())
    actual_ingredients = dao.get_ingredients_for_recipe(recipe_id)

    # Check the results
    db._cursor.fetchall.assert_called_once()
    assert actual_ingredients == []