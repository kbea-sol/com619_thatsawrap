from unittest.mock import MagicMock
import psycopg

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

    """Mock a row of data being returned from the database"""
    def mock_fetchone(self, row : tuple | dict | None):
        #replace the value of fetchone in cursor
        self._cursor.fetchone.return_value = row

    """Mock many rows of data being returned from the database"""
    def mock_fetchall(self, rows : list[tuple]):
        #replace the value of fetchall in cursor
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