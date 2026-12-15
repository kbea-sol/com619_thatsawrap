import os
import psycopg
from psycopg import Connection

import src.http_exceptions as http_exceptions
from src.models.user import User
from datetime import datetime, timezone
from src.models.recipe import Recipe
from src.models.requests.recipe_request import RecipeRequest
from src.models.requests.ingredient_request import IngredientRequest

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
        self.measurement_unit_dao = daos.get_measurement_unit_dao(conn)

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
    

    def get_all_public_recipes(self):
        
        # return all recipes from recipe table
        rows = self._conn.execute(
            """
                SELECT 
                    recipe.recipe_id,
                    recipe.created_by_account,
                    recipe.title,
                    recipe.recipe_image,
                    recipe.is_private,
                    account.username
                FROM recipe
                INNER JOIN account
                    ON recipe.created_by_account = account.account_id
                WHERE is_private = False;
            """
        ).fetchall()

        if rows is None:
            return None
        else:
            returned_recipes = []
            for row in rows:
                recipe = {
                    "recipe_id": row[0],
                    "recipe_account_id": row[1],
                    "recipe_title": row[2],
                    "recipe_image_blob": row[3],
                    "recipe_is_private": row[4],
                    "username": row[5]
                }
                returned_recipes.append(recipe)
        
        return returned_recipes


    def get_all_user_recipes(self, user_id):

        rows = self._conn.execute(
            """
                SELECT 
                    recipe.recipe_id,
                    recipe.created_by_account,
                    recipe.title,
                    recipe.recipe_image,
                    recipe.is_private,
                    account.username
                FROM recipe
                INNER JOIN account
                    ON recipe.created_by_account = account.account_id
                WHERE account_id = %s;
            """,
            (user_id,),
        ).fetchall()

        if rows is None:
            return None
        else:
            returned_recipes = []
            for row in rows:
                recipe = {
                    "recipe_id": row[0],
                    "recipe_account_id": row[1],
                    "recipe_title": row[2],
                    "recipe_image_blob": row[3],
                    "recipe_is_private": row[4],
                    "username": row[5]
                }
                returned_recipes.append(recipe)
        
        return returned_recipes


    def get_users_favourite_recipes(self, user_id):
        rows = self._conn.execute(
            """
                SELECT 
                    recipe.recipe_id,
                    recipe.created_by_account,
                    recipe.title,
                    recipe.recipe_image,
                    recipe.is_private,
                    account.username
                FROM recipe
                INNER JOIN account
                    ON recipe.created_by_account = account.account_id
                INNER JOIN favourite 
                    ON favourite.recipe_id = recipe.recipe_id
                WHERE favourite.account_id = %s
                AND (
                    recipe.is_private = FALSE
                    OR recipe.created_by_account = %s
                );
            """,
            (user_id, user_id),
        ).fetchall()

        if rows is None:
            return None
        else:
            returned_recipes = []
            for row in rows:
                recipe = {
                    "recipe_id": row[0],
                    "recipe_account_id": row[1],
                    "recipe_title": row[2],
                    "recipe_image_blob": row[3],
                    "recipe_is_private": row[4],
                    "username": row[5],
                }
                returned_recipes.append(recipe)
        
        return returned_recipes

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

    def create_recipe(self, recipe: RecipeRequest, created_by_account_id: int) -> int:
        # Save a recipe, its ingredients and its steps.
        # Returns the newly created recipe ID.

        # Keep all recipe inserts in one transaction.
        # If anything fails, all changes are rolled back.
        with self._conn.transaction():

            # Create the main recipe
            row = self._conn.execute(
                """
                INSERT INTO recipe (created_by_account, title, recipe_image, is_private)
                VALUES (%s, %s, %s, %s)
                RETURNING recipe_id
                """,
                (created_by_account_id, recipe.title, recipe.image_blob, recipe.is_private)
            ).fetchone()

            recipe_id = row[0]

            # Save ingredients and link them to the recipe
            for ingredient in recipe.ingredients:
                # Get the ingredient if it exists in the database, otherwise add it
                meas_id = self.measurement_unit_dao.get_measurement_id(ingredient.unit)
                ingredient_id = self.ingredientDao.get_or_create_ingredient(ingredient.ingredient_name, meas_id)

                # Add the ingredient/recipe to the link table
                metric_quantity = float(ingredient.quantity) * self.measurement_unit_dao.get_conversion_to_metric(ingredient.unit)
                self.add_ingredient_to_recipe(recipe_id, ingredient_id, metric_quantity, ingredient.sort_order)

            # Save recipe steps
            for step in recipe.steps:
                self.stepDao.add_step_to_recipe(recipe_id, step)

        self._conn.commit()
        print(f"transaction status: {self._conn.info.transaction_status}")

        # Return ID of the newly added recipe
        return recipe_id

    def add_ingredient_to_recipe(self, recipe_id: int, ingredient_id: int, metric_quantity: float, sort_order: int):
        with self._conn.transaction():
            self._conn.execute(
                """
                INSERT INTO recipe_ingredient (recipe_id, ingredient_id, metric_quantity, sort_order)
                VALUES (%s, %s, %s, %s)
                """,
                (recipe_id, ingredient_id, metric_quantity, sort_order)
            )

    def edit_recipe(self, recipe: RecipeRequest, recipe_id: int) -> int:
        # Save a recipe, its ingredients and its steps.
        # Returns the newly created recipe ID.

        # Keep all recipe inserts in one transaction.
        # If anything fails, all changes are rolled back.
        with self._conn.transaction():

            # Update the main recipe
            updated_recipe_id = self._conn.execute(
                """
                UPDATE recipe
                SET title = %s,
                    recipe_image = %s,
                    is_private = %s
                WHERE recipe_id = %s
                RETURNING recipe_id
                """,
                (recipe.title, recipe.image_blob, recipe.is_private, recipe_id)
            ).fetchone()[0]

            # Remove all ingredients from the link table
            self.remove_all_ingredients_from_recipe(recipe_id)

            # Save ingredients and link them to the recipe
            for ingredient in recipe.ingredients:
                # Get the ingredient if it exists in the database, otherwise add it
                meas_id = self.measurement_unit_dao.get_measurement_id(ingredient.unit)
                ingredient_id = self.ingredientDao.get_or_create_ingredient(ingredient.ingredient_name, meas_id)

                # Add the ingredient/recipe to the link table
                metric_quantity = float(ingredient.quantity) * self.measurement_unit_dao.get_conversion_to_metric(ingredient.unit)
                self.add_ingredient_to_recipe(recipe_id, ingredient_id, metric_quantity, ingredient.sort_order)

            # Remove all recipe steps
            self.stepDao.remove_all_steps_from_recipe(recipe_id)

            # Save recipe steps
            for step in recipe.steps:
                self.stepDao.add_step_to_recipe(recipe_id, step)

        self._conn.commit()
        print(f"transaction status: {self._conn.info.transaction_status}")

        return updated_recipe_id

    def remove_all_ingredients_from_recipe(self, recipe_id):
        with self._conn.transaction():
            self._conn.execute(
                "DELETE FROM recipe_ingredient WHERE recipe_id = %s",
                (recipe_id,)
            )
