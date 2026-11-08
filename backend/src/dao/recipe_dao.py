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

    def get_recipe_by_id(self, recipe_id: int) -> Recipe|None:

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
    
    def get_all_public_recipes(self) -> list[Recipe]|None:
        
        # return all recipes from recipe table
        rows = self._conn.execute(
            """
                SELECT *
                FROM recipe
                WHERE is_private = False
            """
        ).fetchall()

        if rows is None:
            return None
        else:
            returned_recipes = []
            for row in rows:
                recipe_id = row[0]
                comments = self.commentDao.get_comments_for_recipe(recipe_id)
                ingredients = self.ingredientDao.get_ingredients_for_recipe(recipe_id)
                steps = self.stepDao.get_steps_for_recipe(recipe_id)
                nb_likes = self.likeDao.get_nb_likes_for_recipe(recipe_id)
                recipe = Recipe(*row, comments, ingredients, steps, nb_likes)
                returned_recipes.append(recipe)
        
        return returned_recipes
