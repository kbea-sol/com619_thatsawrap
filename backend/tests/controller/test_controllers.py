from tests.fakes.fake_database import FakeDatabase
from src.dao.user_dao import UserDao
from src.controller.login_controller import LoginController
from src.controller.profile_controller import ProfileController
import src.controller.controllers as controllers

def test_get_login_controller():
    db = FakeDatabase()
    dao = UserDao(db.get_connection())
    con = controllers.get_login_controller(dao)
    assert(isinstance(con, LoginController))

def test_get_profile_controller():
    db = FakeDatabase()
    dao = UserDao(db.get_connection())
    con = controllers.get_profile_controller(dao)
    assert(isinstance(con, ProfileController))
