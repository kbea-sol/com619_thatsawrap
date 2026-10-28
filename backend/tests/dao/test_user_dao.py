from src.dao.user_dao import UserDao
from src.models.user import User
from tests.fakes.fake_database import FakeDatabase

"""Ensure that we handle returning results from the database correctly"""
def test_get_user_by_id_returns_user(user_dict):
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())

    user = dao.get_user_by_id(user_dict["account_id"])

    assert user == User(**user_dict)

"""Ensure that we handle returning no results from the database correctly"""
def test_get_user_by_id_invalid_returns_none():
    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    
    user = dao.get_user_by_id(1)

    assert user is None

"""Ensure that we handle returning results from the database correctly"""
def test_get_user_by_username_returns_user(user_dict):
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())

    user = dao.get_user_by_username(user_dict["username"])

    assert user == User(**user_dict)

"""Ensure that we handle returning no results from the database correctly"""
def test_get_user_by_username_invalid_returns_none():
    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    
    user = dao.get_user_by_username("Simon")

    assert user is None

