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
                a.account_id AS account_id,
                a.username AS account_username,
                c.comment_text,
                c.created_at
            FROM comment c
            JOIN account a
                ON c.account_id = a.account_id
            WHERE c.recipe_id = %s
            ORDER BY c.created_at DESC;
            """,
            (recipe_id,),
        ).fetchall()

        # Transform the rows into Comment objects and return the list
        if rows is not None:
            comments = [Comment(*row) for row in rows]
            return comments
        else:
            return []  # Return an empty list if there are no comments

    #retrieve a comment by its ID
    def get_comment(self, comment_id : int) -> Comment|None:
        row = self._conn.execute(
            """
            SELECT 
                c.comment_id,
                c.recipe_id,
                a.account_id AS account_id,
                a.username AS account_username,
                c.comment_text,
                c.created_at
            FROM comment c
            JOIN account a
                ON c.account_id = a.account_id
            WHERE c.comment_id = %s
            """,
            (comment_id,),
        ).fetchone()

        if row is None:
            return None

        return Comment(*row)

    def add_comment(self, recipe_id: int, account_id: int, comment_text: str) -> bool:

        # Add a comment into recipe_comments
        cursor = self._conn.execute(
            """
            INSERT INTO comment 
                (recipe_id, account_id, comment_text, created_at)
            VALUES
                (%s, %s, %s, NOW());
            """,
            (recipe_id, account_id, comment_text)
        )
        self._conn.commit()

        return cursor.rowcount > 0

    def delete_comment(self, comment_id: int) -> bool:

        # Delete a comment
        cursor = self._conn.execute(
            """
            DELETE FROM comment 
            WHERE comment_id = %s;
            """,
            (comment_id,)
        )
        self._conn.commit()

        return cursor.rowcount > 0

    def edit_comment(self, comment_id: int, new_text: str) -> bool:

        # Edit a commentS
        cursor = self._conn.execute(
            """
            UPDATE comment
            SET comment_text = %s
            WHERE comment_id = %s;
            """,
            (new_text, comment_id)
        )
        self._conn.commit()

        return cursor.rowcount > 0