import pytest

from src.dao.favourite_dao import FavouriteDao
from tests.fakes.fake_database import FakeDatabase


def test_is_recipe_favourited_by_user_with_none_account():
    recipe_id = 42

    db = FakeDatabase()
    dao = FavouriteDao(db.get_connection())

    result = dao.is_recipe_favourited_by_user(recipe_id, None)

    db.connection.execute.assert_not_called()
    assert result is False


@pytest.mark.parametrize(
    "nb_favs, expected_result",
    [
        (1, True),
        (0, False),
        (2, False)
    ]
)
def test_is_recipe_favourited_by_user(nb_favs, expected_result):
    recipe_id = 42
    account_id = 10

    db = FakeDatabase()
    db.mock_fetchone((nb_favs,))

    dao = FavouriteDao(db.get_connection())
    result = dao.is_recipe_favourited_by_user(recipe_id, account_id)

    db.connection.execute.assert_called_once_with(
        """
            SELECT COUNT(*) 
            FROM favourite 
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
def test_favourite_recipe(rowcount, expected_result):
    recipe_id = 42
    account_id = 10

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = FavouriteDao(db.get_connection())
    result = dao.favourite_recipe(recipe_id, account_id)

    db.connection.execute.assert_called_once_with(
        """
            INSERT INTO favourite 
                (recipe_id, account_id, favourited_at)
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
def test_unfavourite_recipe(rowcount, expected_result):
    recipe_id = 42
    account_id = 10

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = FavouriteDao(db.get_connection())
    result = dao.unfavourite_recipe(recipe_id, account_id)

    db.connection.execute.assert_called_once_with(
        """
            DELETE FROM favourite 
            WHERE recipe_id = %s
            AND account_id = %s;
            """,
        (recipe_id, account_id)
    )
    db.connection.commit.assert_called_once_with()

    assert result is expected_result