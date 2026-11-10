from psycopg import Connection
from datetime import datetime, timezone

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class FavouriteDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def is_recipe_favourited_by_user(self, recipe_id: int, account_id: int|None) -> bool:

        if account_id is None:
            return False
        
        # Query the database
        nb_favs = self._conn.execute(
            """
            SELECT COUNT(*) 
            FROM favourite 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
            (recipe_id, account_id),
        ).fetchone()[0]

        return nb_favs == 1

    def favourite_recipe(self, recipe_id : int, account_id : int) -> bool:
        # Add a favourite into recipe_likes
        cursor = self._conn.execute(
            """
            INSERT INTO favourite 
                (recipe_id, account_id, favourited_at)
            VALUES
                (%s, %s, NOW())
            ON CONFLICT (recipe_id, account_id) DO NOTHING;
            """,
            (recipe_id, account_id)
        )
        self._conn.commit()

        return cursor.rowcount == 1

    def unfavourite_recipe(self, recipe_id : int, account_id : int) -> bool:
        # Remove a favourite from recipe_likes
        cursor = self._conn.execute(
            """
            DELETE FROM favourite 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
            (recipe_id, account_id)
        )
        self._conn.commit()

        return cursor.rowcount == 1