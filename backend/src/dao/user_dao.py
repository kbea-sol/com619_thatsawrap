import os
import psycopg
from psycopg import Connection
from src.models.user import User

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class UserDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_user_by_id(self, user_id : int) -> 'User|None':
        #TODO: ensure correct column names are used
        row = self._conn.execute(
            "SELECT id, username, hashed_password FROM users WHERE id = %s",
            (user_id,),
        ).fetchone()

        if row is None:
            return None

        return User(id=row[0], username=row[1], hashed_password=row[2])

    def get_user_by_username(self, username : str) -> 'User|None':
        row = self._conn.execute(
            "SELECT id, username, hashed_password FROM users WHERE username = %s",
            (username,),
        ).fetchone()

        if row is None:
            return None

        return User(id=row[0], username=row[1], hashed_password=row[2])
