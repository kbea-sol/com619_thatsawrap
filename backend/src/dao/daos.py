from src.dao.user_dao import UserDao
from src.dao.recipe_dao import RecipeDao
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

def get_recipe_dao(conn : Annotated[Connection, Depends(get_db)]) -> RecipeDao:
    return RecipeDao(conn)