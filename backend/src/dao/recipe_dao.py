
import psycopg
from psycopg import Connection

from src.models.recipe import Recipe, RecipeStep, RecipeIngredient


class RecipeDao:
    def __init__(self, conn: Connection):
        self._conn = conn

    def get_or_create_ingredient(self, name: str) -> int:
        # Find an existing ingredient by name or create it.
        # Returns the ingredient ID.

        row = self._conn.execute(
            """
            INSERT INTO ingredient (name)
            VALUES (%s)
            ON CONFLICT (name)
            DO UPDATE SET name = EXCLUDED.name
            RETURNING ingredient_id
            """,
            (name.strip().capitalize(),)
        ).fetchone()

        return row[0] # returns ingredient ID

    def create_recipe(self, recipe: Recipe) -> int:
        # Save a recipe, its ingredients and its steps.
        # Returns the newly created recipe ID.

        # Keep all recipe inserts in one transaction.
        # If anything fails, all changes are rolled back.
        with self._conn.transaction():

            # Create the main recipe
            row = self._conn.execute(
                """
                INSERT INTO recipe (created_by_account, title, image, is_private)
                VALUES (%s, %s, %s, %s)
                RETURNING recipe_id
                """,
                (recipe.created_by_account, recipe.title, recipe.image, recipe.is_private)
            ).fetchone()

            recipe_id = row[0]

            # Save ingredients and link them to the recipe
            for ingredient in recipe.ingredients:
                ingredient_id = self.get_or_create_ingredient(ingredient.name)

                self._conn.execute(
                    """
                    INSERT INTO recipe_ingredient (recipe_id, ingredient_id, quantity, sort_order)
                    VALUES (%s, %s, %s, %s)
                    """,
                    (recipe_id, ingredient_id, ingredient.quantity, ingredient.sort_order)
                )

                ingredient.ingredient_id = ingredient_id

            # Save recipe steps
            for step in recipe.steps:
                self._conn.execute(
                    """
                    INSERT INTO recipe_step (recipe_id, step_number, instruction)
                    VALUES (%s, %s, %s)
                    """,
                    (recipe_id, step.step_number, step.instruction)
                )

        # Update the recipe object and return its ID
        recipe.recipe_id = recipe_id

        return recipe_id
