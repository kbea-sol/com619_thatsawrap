from backend.src.dao.user_dao import UserDao
from backend.src.dal import get_db
from fastapi import Depends
from psycopg import Connection
from typing import Annotated


# https://fastapi.tiangolo.com/reference/dependencies/
"""
fastapi will resolve the dependency on get_db before starting the function block
get_db is a generator function, and it will yield a Connection object to conn during resolution.
We then pass this to the dao to construct it with an associated connection
"""
def get_user_dao(conn : Annotated[Connection, Depends(get_db)]) -> UserDao:
    return UserDao(conn)