import psycopg
from psycopg import Connection
from datetime import datetime, timezone
from src.models.ingredient import Ingredient

class IngredientDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_ingredients_for_recipe(self, recipe_id: int) -> list[Ingredient]:
        # Query the database
        rows = self._conn.execute(
            """
            SELECT
                ingredient_id,
                ingredient_name,
                sort_order,
                metric_unit,
                imperial_unit,
                metric_quantity,
                imperial_quantity
            FROM recipe_ingredients_view
            WHERE recipe_id = %s
            ORDER BY sort_order;
            """,
        (recipe_id,),
        ).fetchall()

        # Transform the rows into Ingredient objects and return the list
        if rows is not None:
            ingredients = [Ingredient(*row) for row in rows]
            return ingredients

        # Defensive programming, rows should never be None
        else: # pragma: no cover
            return []  # Return an empty list if there are no ingredients