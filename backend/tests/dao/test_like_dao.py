import pytest

from src.dao.like_dao import LikeDao
from tests.fakes.fake_database import FakeDatabase


def test_get_nb_likes_for_recipe():
    recipe_id = 5
    expected_nb_likes = 15

    db = FakeDatabase()
    db.mock_fetchone((expected_nb_likes,))

    dao = LikeDao(db.get_connection())
    actual_nb_likes = dao.get_nb_likes_for_recipe(recipe_id)

    db.connection.execute.assert_called_once_with(
        """
            SELECT COUNT(*) 
            FROM recipe_like 
            WHERE recipe_id = %s;
            """,
        (recipe_id,)
    )
    db._cursor.fetchone.assert_called_once_with()

    assert actual_nb_likes == expected_nb_likes


def test_is_recipe_liked_by_user_with_none_account():
    recipe_id = 5

    db = FakeDatabase()
    dao = LikeDao(db.get_connection())

    result = dao.is_recipe_liked_by_user(recipe_id, None)

    db.connection.execute.assert_not_called()
    assert result is False


@pytest.mark.parametrize(
    "nb_likes, expected_result",
    [
        (1, True),
        (0, False),
        (2, False)
    ]
)
def test_is_recipe_liked_by_user(nb_likes, expected_result):
    recipe_id = 5
    account_id = 10

    db = FakeDatabase()
    db.mock_fetchone((nb_likes,))

    dao = LikeDao(db.get_connection())
    result = dao.is_recipe_liked_by_user(recipe_id, account_id)

    db.connection.execute.assert_called_once_with(
        """
            SELECT COUNT(*) 
            FROM recipe_like 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
        (recipe_id, account_id)
    )
    db._cursor.fetchone.assert_called_once_with()

    assert result is expected_result


@pytest.mark.parametrize(
    "rowcount, expected_result",
    [
        (1, True),
        (0, False)
    ]
)
def test_like_recipe(rowcount, expected_result):
    recipe_id = 5
    account_id = 10

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = LikeDao(db.get_connection())
    result = dao.like_recipe(recipe_id, account_id)

    db.connection.execute.assert_called_once_with(
        """
            INSERT INTO recipe_like 
                (recipe_id, account_id, liked_at)
            VALUES
                (%s, %s, NOW())
            ON CONFLICT (recipe_id, account_id) DO NOTHING;
            """,
        (recipe_id, account_id)
    )
    db.connection.commit.assert_called_once_with()

    assert result is expected_result


@pytest.mark.parametrize(
    "rowcount, expected_result",
    [
        (1, True),
        (0, False)
    ]
)
def test_unlike_recipe(rowcount, expected_result):
    recipe_id = 5
    account_id = 10

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = LikeDao(db.get_connection())
    result = dao.unlike_recipe(recipe_id, account_id)

    db.connection.execute.assert_called_once_with(
        """
            DELETE FROM recipe_like 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
        (recipe_id, account_id)
    )
    db.connection.commit.assert_called_once_with()

    assert result is expected_result