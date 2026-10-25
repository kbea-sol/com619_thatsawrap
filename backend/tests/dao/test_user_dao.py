from src.dao.user_dao import UserDao
from src.dao.User import User
from tests.fakes.fake_database import FakeDatabase

def test_get_user_returns_user():
    db = FakeDatabase()

    db.mock_fetchone((42,"Simon", "fake_password_hash"))

    dao = UserDao(db.get_connection())

    user = dao.get_user(42)

    assert user == User(id=42, username="Simon", password_hash="fake_password_hash")