from src.dao.like_dao import LikeDao
from tests.fakes.fake_database import FakeDatabase

def test_get_nb_likes_for_recipe():
    # Define the expected values
    recipe_id = 5
    expected_nb_likes = 15

    # Create the DB stub
    db = FakeDatabase()
    db.mock_fetchone((expected_nb_likes,))

    # Execute the method under test
    dao = LikeDao(db.get_connection())

    # Check the results
    actual_nb_likes = dao.get_nb_likes_for_recipe(recipe_id)
    assert actual_nb_likes == expected_nb_likes
