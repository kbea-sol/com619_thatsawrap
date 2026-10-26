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

    # assumes we are handling transactions at the dao level (commit, etc.)
    # May be better to centralise transaction handling somewhere else...
    def create_user(self, username : str, hashed_password : str) -> 'User|None':
        # 'on conflict' checks whether username already exists in the database
        # 'returning' returns the selected values
        # https://www.postgresql.org/docs/current/sql-insert.html
        row = self._conn.execute(
            """
            INSERT INTO users (username, hashed_password)
            VALUES (%s, %s)
            ON CONFLICT (username) DO NOTHING
            RETURNING id, username, hashed_password
            """,
            (username, hashed_password)
        ).fetchone()

        #safety, return before commit if invalid
        if row is None:
            return None

        #commit to the database
        self._conn.commit()

        #and return the retrieved values to the caller
        return User(
            id=row[0],
            username=row[1],
            hashed_password=row[2]
        )
