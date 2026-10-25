from src.dao.user_dao import UserDao
from src.models.user import User
from tests.fakes.fake_database import FakeDatabase

"""Ensure that we handle returning results from the database correctly"""
def test_get_user_returns_user():
    db = FakeDatabase()
    db.mock_fetchone((42,"Simon", "fake_hashed_password"))

    dao = UserDao(db.get_connection())

    user = dao.get_user(42)

    assert user == User(id=42, username="Simon", hashed_password="fake_hashed_password")

"""Ensure that we handle returning no results from the database correctly"""
def test_get_user_invalid_returns_none():
    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    
    user = dao.get_user(1)

    assert user is None

