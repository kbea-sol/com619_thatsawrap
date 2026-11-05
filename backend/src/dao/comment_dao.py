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
            SELECT 
                c.comment_id,
                c.recipe_id,
                a.username AS account_username,
                c.comment_text,
                c.created_at
            FROM comment c
            JOIN account a
                ON c.account_id = a.account_id
            WHERE c.recipe_id = %s;
            """,
            (recipe_id,),
        ).fetchall()

        # Transform the rows into Comment objects and return the list
        if rows is not None:
            comments = [Comment(*row) for row in rows]
            return comments
        else:
            return []  # Return an empty list if there are no comments
