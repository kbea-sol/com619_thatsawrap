import psycopg
from psycopg import Connection
from datetime import datetime, timezone
from src.models.ingredient import Ingredient

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class IngredientDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_ingredients_for_recipe(self, recipe_id: int) -> list[Ingredient]:
        # Query the database
        rows = self._conn.execute(
            """SELECT
                i.ingredient_id,
                i.ingredient_name,
                ri.quantity,
                ri.sort_order,
                m.metric_unit,
                m.imperial_unit
            FROM recipe_ingredient ri
            JOIN ingredient i
                ON ri.ingredient_id = i.ingredient_id
            JOIN measurement_unit m
                ON i.measurement_id = m.measurement_id
            WHERE ri.recipe_id = %s;
            """,
            (recipe_id,),
        ).fetchall()

        # Transform the rows into Ingredient objects and return the list
        if rows is not None:
            ingredients = [Ingredient(*row) for row in rows]
            return ingredients
        else:
            return []  # Return an empty list if there are no comments