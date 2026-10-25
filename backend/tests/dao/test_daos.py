from src.dao.user_dao import UserDao
import src.dao.daos as daos
from tests.fakes.fake_database import FakeDatabase
from fastapi import Depends, FastAPI

"""Test user dao factory"""
def test_get_user_dao():
    app = FastAPI()
    db = FakeDatabase()
    conn = db.get_connection()

    dao = daos.get_user_dao(conn)

    #ensure we successfully create a UserDao
    assert isinstance(dao, UserDao)
    #ensure the dao uses the supplied connection
    assert dao._conn is conn