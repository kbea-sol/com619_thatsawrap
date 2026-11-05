from psycopg import Connection
from datetime import datetime, timezone

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class FavouriteDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def favourite_recipe(self, recipe_id : int, account_id : int) -> bool:
        # Add a like into recipe_likes
        self._conn.execute(
            """
            INSERT INTO favourite 
                (recipe_id, account_id, favourited_at)
            VALUES
                (%s, %s, NOW());
            """,
            (recipe_id, account_id)
        )

        return True

    def unfavourite_recipe(self, recipe_id : int, account_id : int) -> bool:
        # Add a like into recipe_likes
        self._conn.execute(
            """
            DELETE FROM favourite 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
            (recipe_id, account_id)
        )

        return True