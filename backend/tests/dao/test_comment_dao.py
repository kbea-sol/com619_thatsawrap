from src.dao.comment_dao import CommentDao
from src.models.comment import Comment
from tests.fakes.fake_database import FakeDatabase
from datetime import datetime

def test_get_comments_for_recipe_successful():
    recipe_id = 13
    expected_comments = [
        {
            "comment_id" : 5,
            "recipe_id" : recipe_id,
            "account_id" : 73,
            "comment_text" : "Super Cool Wrap",
            "created_at" : datetime(2026, 10, 31, 13, 30, 0)
        },
        {
            "comment_id" : 63,
            "recipe_id" : recipe_id,
            "account_id" : 3,
            "comment_text" : "WrapGod!",
            "created_at" : datetime(2024, 10, 31, 13, 30, 0)
        },
    ]
    comment_tuples = [tuple(comment.values()) for comment in expected_comments]

    db = FakeDatabase()
    db.mock_fetchall(comment_tuples)

    dao = CommentDao(db.get_connection())

    actual_comments = dao.get_comments_for_recipe(recipe_id)

    index = 0
    for comment in actual_comments:
        assert comment == Comment(**expected_comments[index])
        index += 1
