from unittest.mock import MagicMock
import psycopg

#Uses a mocked connection, to be patched 
class FakeDatabase:
    def __init__(self):
        self.connection = MagicMock(spec=psycopg.Connection)
        self._cursor = MagicMock(spec=psycopg.Cursor)

        #mock the cursor returned from execute separately for easier setup, this hosts methods such as fetchone
        self.connection.execute.return_value = self._cursor

    def get_connection(self):
        return self.connection

    """Mock a row of data being returned from the database"""
    def mock_fetchone(self, row : tuple | None):
        #return value of execute is a cursor, which hosts the fetchone method
        self._cursor.fetchone.return_value = row

    """Mock many rows of data being returned from the database"""
    def mock_fetchall(self, rows : list[tuple]):
        #return value of execute is a cursor, which hosts the fetchall method
        self._cursor.return_value.fetchall.return_value = rows