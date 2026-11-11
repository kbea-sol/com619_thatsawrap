from src.dao.user_dao import UserDao
<<<<<<< HEAD
from src.dao.recipe_dao import RecipeDao
=======
from src.dao.comment_dao import CommentDao
from src.dao.ingredient_dao import IngredientDao
from src.dao.like_dao import LikeDao
from src.dao.favourite_dao import FavouriteDao
from src.dao.recipe_dao import RecipeDao
from src.dao.step_dao import StepDao
>>>>>>> 83495787d2d26b76b9e1ef85fb8ac6d559bfc5e6
from src.dal import get_db
from fastapi import Depends
from psycopg import Connection
from typing import Annotated


"""
fastapi will resolve the dependency on get_db before starting the function block
get_db is a generator function, and it will yield a Connection object to conn during resolution.
We then pass this to the dao to construct it with an associated connection

https://fastapi.tiangolo.com/reference/dependencies/
"""
def get_user_dao(conn : Annotated[Connection, Depends(get_db)]) -> UserDao:
    return UserDao(conn)

<<<<<<< HEAD
def get_recipe_dao(conn : Annotated[Connection, Depends(get_db)]) -> RecipeDao:
    return RecipeDao(conn)
=======
def get_comment_dao(conn : Annotated[Connection, Depends(get_db)]) -> CommentDao:
    return CommentDao(conn)

def get_ingredient_dao(conn : Annotated[Connection, Depends(get_db)]) -> IngredientDao:
    return IngredientDao(conn)

def get_like_dao(conn : Annotated[Connection, Depends(get_db)]) -> LikeDao:
    return LikeDao(conn)

def get_favourite_dao(conn : Annotated[Connection, Depends(get_db)]) -> FavouriteDao:
    return FavouriteDao(conn)

def get_recipe_dao(conn : Annotated[Connection, Depends(get_db)]) -> RecipeDao:
    return RecipeDao(conn)

def get_step_dao(conn : Annotated[Connection, Depends(get_db)]) -> StepDao:
    return StepDao(conn)
>>>>>>> 83495787d2d26b76b9e1ef85fb8ac6d559bfc5e6
