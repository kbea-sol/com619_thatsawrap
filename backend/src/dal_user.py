import os
import psycopg
from psycopg import Connection

"""retrieve a user's username from the database by user id"""
def get_user_name(conn : Connection, user_id : int) -> 'str|None':
    row = conn.execute(
        "SELECT username FROM users WHERE id = %s",
        (user_id,),
    ).fetchone()

    return row[0] if row else None

"""retrieve a user's password from the database by user id"""
def get_user_password(conn : Connection, user_id : int) -> 'str|None':
    row = conn.execute(
        "SELECT password FROM users WHERE id = %s",
        (user_id,),
    ).fetchone()

    return row[0] if row else None