import os
import psycopg
from psycopg import Connection
from backend.src.dao.User import User

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class UserDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_user(self, conn : Connection, user_id : int) -> 'User|None':
        row = conn.execute(
            "SELECT id FROM users WHERE id = %s",
            (user_id,),
        ).fetchone()

        if row is None:
            return None

        return User(id=row[0])