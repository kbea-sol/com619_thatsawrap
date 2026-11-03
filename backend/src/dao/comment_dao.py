import psycopg
from psycopg import Connection
from src.models.comment import Comment

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class CommentDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_comments_for_recipe(self, recipe_id: int) -> list[Comment]:
        # Query the database
        rows = self._conn.execute(
            """
            "SELECT * 
            FROM comment 
            WHERE recipe_id = %d;
            """,
            (recipe_id,),
        ).fetchall()

        # Transform the rows into Comment objects and return the list
        if rows is not None:
            comments = [Comment(*row) for row in rows]
            return comments
        else:
            return []  # Return an empty list if there are no comments
