# data access layer
# responsible for handling all interactions between the app and the database
# this can be changed, and be split into multiple files
import os

import psycopg
from psycopg.rows import dict_row


def get_db():
    # one connection per request
    # can be changed further to use connection pooling if needed
    # psycopg does not autocommit, so write queries must call conn.commit()
    conn = psycopg.connect(os.environ["DATABASE_URL"])
    try:
        yield conn
    finally:
        conn.close()

def get_recipe_json(conn: psycopg.Connection, recipe_id: int):
    with conn.cursor(row_factory=dict_row) as cur:
        cur.execute(
            "SELECT * FROM recipe WHERE recipe_id = %d;",
            recipe_id
        )
        return cur.fetchone()
    
