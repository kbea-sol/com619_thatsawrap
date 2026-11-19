from src.dao.step_dao import Step, StepDao
from tests.fakes.fake_database import FakeDatabase

def test_get_steps_for_recipe():
    # Define the expected values
    recipe_id = 3
    expected_steps = [
        {
            "step_number" : 2,
            "instruction" : "Wrap that thang"
        },
        {
            "step_number" : 1,
            "instruction" : "Fill your tortilla"
        },
    ]
    step_tuples = [tuple(step.values()) for step in expected_steps]

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchall(step_tuples)

    # Execute the method under test
    dao = StepDao(db.get_connection())

    # Check the results
    actual_steps = dao.get_steps_for_recipe(recipe_id)
    index = 0
    for step in actual_steps:
        assert step == Step(**expected_steps[index])
        index+=1

def test_get_stepss_for_recipe_none():
    # Define the expected values
    recipe_id = 2
    expected_steps = []

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchall(None)

    # Execute the method under test
    dao = StepDao(db.get_connection())
    actual_steps = dao.get_steps_for_recipe(recipe_id)

    # Check the results
    db._cursor.fetchall.assert_called_once()
    assert actual_steps == expected_steps

def test_create_steps_for_recipe():
    # Define the expected values
    recipe_id = 2
    step = Step(1, "Cook the wrap.")

    # Create the DB stub
    db = FakeDatabase()
    db.mock_execute(None)

    # Execute the method under test
    dao = StepDao(db.get_connection())
    dao.add_step_to_recipe(recipe_id, step)

    # Check the results
    db._cursor.execute.assert_called_once_with(
        """
        INSERT INTO recipe_step (recipe_id, step_number, instruction)
        VALUES (%s, %s, %s)
        """,
        (recipe_id, step.step_number, step.instruction)
    )

def test_remove_all_steps_from_recipe():
    recipe_id = 19
    
    # Set up the FakeDatabase
    db = FakeDatabase()
    db.mock_rowcount(1)

    # Create the DAO
    dao = StepDao(db.get_connection())

    # Execute the method under test
    dao.remove_all_steps_from_recipe(recipe_id)

    # Assert the behaviour is as expected
    db._cursor.execute.assert_called_once_with(
                """
                DELETE FROM recipe_step
                WHERE recipe_id = %s
                """,
                (recipe_id,)
    )
