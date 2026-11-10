import os
import psycopg
from psycopg import Connection
from src.models.user import User
from datetime import datetime, timezone

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class UserDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_user_by_id(self, user_id : int) -> 'User|None':
        row = self._conn.execute(
            """
            SELECT 
            account_id, username, password_hash, pfp_blob, created_at, dark_mode, units 
            FROM account
            WHERE account_id = %s
            """,
            (user_id,),
        ).fetchone()

        if row is None:
            return None

        return User(*row)

    def get_user_by_username(self, username : str) -> 'User|None':
        row = self._conn.execute(
            """
            SELECT 
            account_id, username, password_hash, pfp_blob, created_at, dark_mode, units 
            FROM account
            WHERE username = %s
            """,
            (username,),
        ).fetchone()

        if row is None:
            return None

        return User(*row)

    # assumes we are handling transactions at the dao level (commit, etc.)
    # May be better to centralise transaction handling somewhere else...
    def create_user(self, username : str, password_hash : str) -> 'User|None':

        
        #we set defaults here assuming there's no handling for it at the database yet.
        #TODO: set defaults for these values at the database level
        created_at = datetime.now(timezone.utc)
        dark_mode = False
        units = "metric"
        pfp_blob = None

        # 'on conflict' checks whether username already exists in the database
        # 'returning' returns the selected values
        # https://www.postgresql.org/docs/current/sql-insert.html
        row = self._conn.execute(
            """
            INSERT INTO account (username, password_hash, pfp_blob, created_at, dark_mode, units)
            VALUES (%s, %s, %s, %s, %s, %s)
            ON CONFLICT (username) DO NOTHING
            RETURNING account_id, username, password_hash, pfp_blob, created_at, dark_mode, units
            """,
            (username, password_hash, pfp_blob, created_at, dark_mode, units)
        ).fetchone()

        #safety, return before commit if invalid
        if row is None:
            return None

        #commit to the database
        self._conn.commit()

        #TODO should probably verify the commit was successful somehow. 
        #Transaction manager would be beneficial above the dao

        #and return the retrieved values to the caller
        return User(*row)

    #update a user's information based on supplied object
    def update_user(self, user : User) -> bool:
        #update fields based 
        cursor = self._conn.execute(
            """
            UPDATE account
            SET
                username = %s,
                password_hash = %s,
                pfp_blob = %s,
                dark_mode = %s,
                units = %s
            WHERE account_id = %s
            """,
            (
                user.username,
                user.password_hash,
                user.pfp_blob,
                user.dark_mode,
                user.units,
                user.account_id
            )
        )
        #commit entry
        self._conn.commit()
        #if update successful, return true. Else false.
        return cursor.rowcount > 0
