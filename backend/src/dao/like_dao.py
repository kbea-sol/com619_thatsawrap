import psycopg
from psycopg import Connection
from datetime import datetime, timezone

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class LikeDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_nb_likes_for_recipe(self, recipe_id : int) -> int:
        
        # Query the database
        nb_likes = self._conn.execute(
            """
            "SELECT COUNT(*) 
            FROM recipe_like 
            WHERE recipe_id = %d;
            """,
            (recipe_id,),
        ).fetchone()[0]

        return nb_likes