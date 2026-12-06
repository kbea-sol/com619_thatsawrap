from datetime import datetime

import pytest

from src.dao.comment_dao import CommentDao
from src.models.comment import Comment
from tests.fakes.fake_database import FakeDatabase


def test_get_comment_successful():
    comment_id = 1
    created_at = datetime(2026, 11, 8, 12, 0, 0)

    row = (comment_id, 42, 1, "Aidan", "Absolutely delicious!", created_at)

    db = FakeDatabase()
    db.mock_fetchone(row)

    dao = CommentDao(db.get_connection())
    result = dao.get_comment(comment_id)

    db.connection.execute.assert_called_once_with(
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
        (comment_id,)
    )
    db._cursor.fetchone.assert_called_once_with()

    assert result == Comment(
        comment_id, 42, 1, "Aidan", "Absolutely delicious!", created_at
    )

def test_get_comment_not_found():
    comment_id = 100

    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = CommentDao(db.get_connection())
    result = dao.get_comment(comment_id)

    db.connection.execute.assert_called_once_with(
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
        (comment_id,)
    )
    db._cursor.fetchone.assert_called_once_with()

    assert result is None

def test_get_comments_for_recipe_successful():
    recipe_id = 42
    created_at = datetime(2026, 11, 8, 12, 0, 0)

    rows = [
        (1, recipe_id, 1, "Aidan", "Absolutely delicious!", created_at),
        (2, recipe_id, 2, "Kathryn", "Great recipe!", created_at)
    ]

    db = FakeDatabase()
    db.mock_fetchall(rows)

    dao = CommentDao(db.get_connection())
    result = dao.get_comments_for_recipe(recipe_id)

    db.connection.execute.assert_called_once_with(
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
        (recipe_id,)
    )
    db._cursor.fetchall.assert_called_once_with()

    assert result == [
        Comment(1, recipe_id, 1, "Aidan", "Absolutely delicious!", created_at),
        Comment(2, recipe_id, 2, "Kathryn", "Great recipe!", created_at)
    ]


def test_get_comments_for_recipe_with_none():
    recipe_id = 42

    db = FakeDatabase()
    db.mock_fetchall(None)

    dao = CommentDao(db.get_connection())
    result = dao.get_comments_for_recipe(recipe_id)

    db.connection.execute.assert_called_once_with(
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
    (recipe_id,)
    )
    db._cursor.fetchall.assert_called_once_with()

    assert result == []


@pytest.mark.parametrize(
    "rowcount, expected_result",
    [
        (1, True),
        (0, False)
    ]
)
def test_add_comment(rowcount, expected_result):
    recipe_id = 42
    account_id = 10
    comment_text = "This wrap is absolutely delicious!"

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = CommentDao(db.get_connection())
    result = dao.add_comment(recipe_id, account_id, comment_text)

    db.connection.execute.assert_called_once_with(
        """
            INSERT INTO comment 
                (recipe_id, account_id, comment_text, created_at)
            VALUES
                (%s, %s, %s, NOW());
            """,
        (recipe_id, account_id, comment_text)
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
def test_delete_comment(rowcount, expected_result):
    comment_id = 42

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = CommentDao(db.get_connection())
    result = dao.delete_comment(comment_id)

    db.connection.execute.assert_called_once_with(
        """
            DELETE FROM comment 
            WHERE comment_id = %s;
            """,
        (comment_id,)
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
def test_edit_comment(rowcount, expected_result):
    comment_id = 42
    new_text = "This wrap is even better than I remembered!"

    db = FakeDatabase()
    db.mock_rowcount(rowcount)

    dao = CommentDao(db.get_connection())
    result = dao.edit_comment(comment_id, new_text)

    db.connection.execute.assert_called_once_with(
        """
            UPDATE comment
            SET comment_text = %s
            WHERE comment_id = %s;
            """,
        (new_text, comment_id)
    )
    db.connection.commit.assert_called_once_with()

    assert result is expected_result