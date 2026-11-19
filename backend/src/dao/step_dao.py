import psycopg
from psycopg import Connection
from datetime import datetime, timezone
from src.models.step import Step

#returns a basic user model from the database
#relies on a connection, which isn't handed directly back from psycopg. 
class StepDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    def get_steps_for_recipe(self, recipe_id: int) -> list[Step]:
        # Query the database
        rows = self._conn.execute(
            """
            SELECT step_number, instruction
            FROM recipe_step 
            WHERE recipe_id = %s;
            """,
            (recipe_id,),
        ).fetchall()

        # Transform the rows into Comment objects and return the list
        if rows is not None:
            steps = [Step(*row) for row in rows]
            return steps
        else:
            return []  # Return an empty list if there are no comments

    def add_step_to_recipe(self, recipe_id, step):
        
        with self._conn.transaction():
            # Save recipe steps
            self._conn.execute(
                """
                INSERT INTO recipe_step (recipe_id, step_number, instruction)
                VALUES (%s, %s, %s)
                """,
                (recipe_id, step.step_number, step.instruction)
            )

    def remove_all_steps_from_recipe(self, recipe_id):
        with self._conn.transaction():
            self._conn.execute(
                """
                DELETE FROM recipe_step
                WHERE recipe_id = %s
                """,
                (recipe_id,)
            )
        