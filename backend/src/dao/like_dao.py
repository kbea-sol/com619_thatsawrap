from psycopg import Connection
from datetime import datetime, timezone

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class LikeDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_nb_likes_for_recipe(self, recipe_id: int) -> int:
        
        # Query the database
        nb_likes = self._conn.execute(
            """
            SELECT COUNT(*) 
            FROM recipe_like 
            WHERE recipe_id = %s;
            """,
            (recipe_id,),
        ).fetchone()[0]

        return nb_likes

    def is_recipe_liked_by_user(self, recipe_id: int, account_id: int|None) -> bool:

        if account_id is None:
            return False
        
        # Query the database
        nb_likes = self._conn.execute(
            """
            SELECT COUNT(*) 
            FROM recipe_like 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
            (recipe_id, account_id),
        ).fetchone()[0]

        return nb_likes == 1


    def like_recipe(self, recipe_id: int, account_id: int) -> bool:

        # Add a like into recipe_likes
        cursor = self._conn.execute(
            """
            INSERT INTO recipe_like 
                (recipe_id, account_id, liked_at)
            VALUES
                (%s, %s, NOW())
            ON CONFLICT (recipe_id, account_id) DO NOTHING;
            """,
            (recipe_id, account_id)
        )
        self._conn.commit()

        return cursor.rowcount == 1

    def unlike_recipe(self, recipe_id: int, account_id: int) -> bool:

        # Delete the like from the table
        cursor = self._conn.execute(
            """
            DELETE FROM recipe_like 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
            (recipe_id, account_id)
        )
        self._conn.commit()

        return cursor.rowcount == 1
