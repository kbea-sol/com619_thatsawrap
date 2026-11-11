<<<<<<< HEAD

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
=======
import os
import psycopg
from psycopg import Connection

import src.http_exceptions as http_exceptions
from src.models.user import User
from datetime import datetime, timezone
from src.models.recipe import Recipe

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class RecipeDao:
    def __init__(self, conn : Connection):
        import src.dao.daos as daos
        self._conn = conn
        self.commentDao = daos.get_comment_dao(conn)
        self.ingredientDao = daos.get_ingredient_dao(conn)
        self.stepDao = daos.get_step_dao(conn)
        self.likeDao = daos.get_like_dao(conn)

    def get_recipe_by_id(self, recipe_id: int) -> Recipe:

        # Get the row from the recipe table
        row = self._conn.execute(
            """
            SELECT * 
            FROM recipe 
            WHERE recipe_id = %s;
            """,
            (recipe_id,),
        ).fetchone()

        # throw an error if the recipe isn't found
        if row is None:
            raise http_exceptions.RECIPE_NOT_FOUND_EXCEPTION

        # Get the list of comments
        comments = self.commentDao.get_comments_for_recipe(recipe_id)

        # Get the list of ingredients
        ingredients = self.ingredientDao.get_ingredients_for_recipe(recipe_id)

        # Get the list of steps
        steps = self.stepDao.get_steps_for_recipe(recipe_id)

        # Get the number of likes
        nb_likes = self.likeDao.get_nb_likes_for_recipe(recipe_id)

        # Create and return the recipe object
        recipe = Recipe(*row, comments, ingredients, steps, nb_likes)
        return recipe
<<<<<<< HEAD
>>>>>>> 83495787d2d26b76b9e1ef85fb8ac6d559bfc5e6
=======

    def delete_recipe_by_id(self, recipe_id: int) -> bool:
        try:
            cursor = self._conn.execute(
                """
                DELETE FROM recipe
                WHERE recipe_id = %s;
                """,
                (recipe_id,)
            )
            self._conn.commit()

            return cursor.rowcount > 0

        except Exception:
            self._conn.rollback()
            raise
>>>>>>> ac70982ca5f2ff11338ee281f44c34a6ce978a94
