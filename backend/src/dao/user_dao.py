import os
import psycopg
from psycopg import Connection
from src.models.User import User

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class UserDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_user(self, user_id : int) -> 'User|None':
        #TODO: ensure correct column names are used
        row = self._conn.execute(
            "SELECT id, username, password_hash FROM users WHERE id = %s",
            (user_id,),
        ).fetchone()

        if row is None:
            return None

        return User(id=row[0], username=row[1], password_hash=row[2])
