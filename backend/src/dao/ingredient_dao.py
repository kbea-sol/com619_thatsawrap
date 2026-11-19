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

    def get_or_create_ingredient(self, ingredient_name: int, measurement_id: int) -> int:
        # Find an existing ingredient by name or create it.
        # Returns the ingredient ID.

        row = self._conn.execute(
            """
            INSERT INTO ingredient (ingredient_name, measurement_id)
            VALUES (%s, %s)
            ON CONFLICT ON CONSTRAINT unique_ingredient_measurement
            DO UPDATE SET ingredient_name = EXCLUDED.ingredient_name
            RETURNING ingredient_id
            """,
            (ingredient_name.strip().capitalize(), measurement_id)
        ).fetchone()

        return row[0] # returns ingredient ID
