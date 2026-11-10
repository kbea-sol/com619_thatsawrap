from unittest.mock import MagicMock
import psycopg
from typing import overload


#Uses a mocked connection and cursor, to simulate database behaviour
class FakeDatabase:
    def __init__(self):
        self.connection = MagicMock(spec=psycopg.Connection)
        self._cursor = MagicMock(spec=psycopg.Cursor)

        #mock the cursor returned from execute separately for easier setup, this hosts methods such as fetchone
        self.connection.execute.return_value = self._cursor
        self.connection.cursor.return_value.__enter__.return_value = self._cursor

    """Return a connection to the database. Useful for dao tests"""
    def get_connection(self):
        return self.connection

    """Mock fetchone returning either a single row or successive rows."""
    def mock_fetchone(
            self,
            rows: tuple | dict | None | list[tuple | dict | None],
            is_multiple_stubs: bool = False
    ):
        if is_multiple_stubs:
            self._cursor.fetchone.side_effect = rows
        else:
            self._cursor.fetchone.return_value = rows

    """Mock fetchmany returning either a single row or successive rows."""
    def mock_fetchall(
            self,
            rows : list[tuple | dict | None] | list[list[tuple | dict | None]] | None,
            is_multiple_stubs: bool = False
    ):
        if is_multiple_stubs:
            self._cursor.fetchall.side_effect = rows
        else:
            self._cursor.fetchall.return_value = rows

    """Mock the count of rows retrieved/modified by an action"""
    def mock_rowcount(self, count: int):
        self._cursor.rowcount = count

    """Mock a commit return value"""
    def mock_commit(self):
        self.connection.commit.return_value = None

    """Mock a rollback return value"""
    def mock_rollback(self):
        self.connection.rollback.return_value = None

    def mock_execute(self, value):
        self.connection.execute.return_value = value

    def mock_rowcount(self, count: int):
        self.mock_cursor_other("rowcount", count)

    def mock_cursor_other(self, attribute_path, value):

        attributes = attribute_path.split(".")
        mock = self._cursor

        for attribute in attributes[:-1]:
            mock = getattr(mock, attribute)

        setattr(mock, attributes[-1], value)