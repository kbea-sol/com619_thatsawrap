from unittest.mock import MagicMock, patch
import pytest
import backend.src.dal as dal

test_datbase_url = "postgresql://test"


@patch("src.dal.psycopg.connect")
def test_get_db_yields_connection(mock_connect, monkeypatch):
    # Patch the env variable
    monkeypatch.setenv("DATABASE_URL", test_datbase_url)

    # Create the mock
    mock_conn = MagicMock()
    mock_connect.return_value = mock_conn

    # Get the db connection
    db = dal.get_db()
    conn = next(db)

    # Assert the behaviour is as expected
    assert conn is mock_conn
    mock_connect.assert_called_once_with(test_datbase_url)

    db.close()
    mock_conn.close.assert_called_once()


@patch("src.dal.psycopg.connect")
def test_get_db_closes_connection_after_use(mock_connect, monkeypatch):
    # Patch the env variable
    monkeypatch.setenv("DATABASE_URL", test_datbase_url)

    # Create the mock
    mock_conn = MagicMock()
    mock_connect.return_value = mock_conn

    # Get the db connection
    db = dal.get_db()
    next(db)

    # Check that the db is now closed
    with pytest.raises(StopIteration):
        next(db)

    mock_conn.close.assert_called_once()


def test_get_db_raises_if_database_url_missing(monkeypatch):
    # Patch the env variable
    monkeypatch.delenv("DATABASE_URL", raising=False)

    # Check that an exception is raised
    with pytest.raises(KeyError, match="DATABASE_URL"):
        next(dal.get_db())