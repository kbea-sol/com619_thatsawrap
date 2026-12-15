from src.controller.profile_controller import ProfileController
from src.dao.user_dao import UserDao
from tests.fakes.fake_database import FakeDatabase
from src.models.user import UserProfile, UserPreferences
from unittest.mock import MagicMock
from src.auth.password_auth import PasswordAuth
import src.http_exceptions as cexcpt
import pytest
from fastapi import HTTPException

def assert_http_exception(excpt, expected):
    info = excpt.value

    assert info.status_code == expected.status_code
    assert info.detail == expected.detail
    assert info.headers == expected.headers


# Get Profile Information

#happy
def test_get_profile(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    profile = con.get_profile(uid)

    assert isinstance(profile, UserProfile)
    assert profile.user_id == uid
    assert profile.username == user_dict["username"]

#404
def test_get_profile_no_user():
    uid = 1

    db = FakeDatabase()
    db.mock_fetchone(None)
    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.get_profile(uid)

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)


# Get Profile Avatar

#happy
def test_get_profile_avatar(user_dict):
    uid = user_dict["account_id"]

    #mock
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    avatar = con.get_profile_avatar(uid)

    assert avatar == user_dict["pfp_blob"]

#404
def test_get_profile_avatar_no_user():
    uid = 1

    #mock
    db = FakeDatabase()
    db.mock_fetchone(None)
    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.get_profile_avatar(uid)

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)


# Update Profile Information

#happy
def test_update_profile(user_dict):
    uid = user_dict["account_id"]

    new_username = "mimimimimi"

    db = FakeDatabase()

    #mock id, username
    db.mock_fetchone(
        [tuple(user_dict.values()), None],
        is_multiple_stubs=True
    )

    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    profile = con.update_profile(
        uid,
        username=new_username,
    )

    assert isinstance(profile, UserProfile)
    assert profile.user_id == uid
    assert profile.username == new_username

#404
def test_update_profile_no_user():
    uid = 1

    #mock
    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_profile(uid, username="UpdatedUser")

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)

#409
def test_update_profile_username_exists(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()

    #mock existing and conflicting username
    db.mock_fetchone(
        [
            tuple(user_dict.values()),
            tuple(user_dict.values())
        ],
        is_multiple_stubs=True
    )

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_profile(uid, username="AnotherUser")

    assert_http_exception(excpt, cexcpt.USERNAME_EXISTS_EXCEPTION)

#500
def test_update_profile_update_fail(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()

    #mock id, username
    db.mock_fetchone([tuple(user_dict.values()),None],
        is_multiple_stubs=True
    )

    db.mock_rowcount(0)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_profile(uid, username="UpdatedUser")

    assert_http_exception(excpt, cexcpt.USER_UPDATE_FAILED_EXCEPTION)


# Update Preferences

# Get Preferences

# happy
def test_get_preferences(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    preferences = con.get_preferences(uid)

    assert isinstance(preferences, UserPreferences)
    assert preferences.user_id == uid
    assert preferences.dark_mode == user_dict["dark_mode"]
    assert preferences.units == user_dict["units"]


# 404
def test_get_preferences_no_user():
    uid = 1

    db = FakeDatabase()
    db.mock_fetchone(None)
    dao = UserDao(db.get_connection())

    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.get_preferences(uid)

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)


# Update Preferences

# happy
def test_update_preferences(user_dict):
    uid = user_dict["account_id"]

    new_dark_mode = not user_dict["dark_mode"]
    new_units = "imperial" if user_dict["units"] == "metric" else "metric"

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    preferences = con.update_preferences(
        uid,
        dark_mode=new_dark_mode,
        units=new_units
    )

    assert isinstance(preferences, UserPreferences)
    assert preferences.user_id == uid
    assert preferences.dark_mode == new_dark_mode
    assert preferences.units == new_units


# 404
def test_update_preferences_no_user():
    uid = 1

    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_preferences(uid, dark_mode=True)

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)


# 500
def test_update_preferences_update_fail(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(0)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_preferences(uid, dark_mode=True)

    assert_http_exception(excpt, cexcpt.USER_UPDATE_FAILED_EXCEPTION)


# Update Password

#happy
def test_update_password(user_dict):
    uid = user_dict["account_id"]

    current_password = "old-password"
    new_password = "new-password"
    new_hash = "new-password-hash"

    #mock
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())

    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_pauth.verify_password.return_value = True
    mock_pauth.hash_password.return_value = new_hash

    con = ProfileController(dao, mock_pauth)

    result = con.update_password(
        uid,
        current_password,
        new_password
    )

    assert result is None

    mock_pauth.verify_password.assert_called_once_with(
        current_password,
        user_dict["password_hash"]
    )

    mock_pauth.hash_password.assert_called_once_with(new_password)

#404
def test_update_password_no_user():
    uid = 1

    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())

    mock_pauth = MagicMock(spec=PasswordAuth)

    con = ProfileController(dao, mock_pauth)

    with pytest.raises(HTTPException) as excpt:
        con.update_password(uid, "old-password", "new-password")

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)

    mock_pauth.verify_password.assert_not_called()
    mock_pauth.hash_password.assert_not_called()

#401
def test_update_password_invalid_password(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    dao = UserDao(db.get_connection())

    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_pauth.verify_password.return_value = False

    con = ProfileController(dao, mock_pauth)

    with pytest.raises(HTTPException) as excpt:
        con.update_password(uid, "bad-password", "new-password")

    assert_http_exception(excpt, cexcpt.INVALID_PASSWORD_EXCEPTION)

    mock_pauth.verify_password.assert_called_once_with(
        "bad-password",
        user_dict["password_hash"]
    )

    mock_pauth.hash_password.assert_not_called()

#500
def test_update_password_invalid_update_fail(user_dict):
    uid = user_dict["account_id"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    # Update fails.
    db.mock_rowcount(0)

    dao = UserDao(db.get_connection())

    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_pauth.verify_password.return_value = True
    mock_pauth.hash_password.return_value = "new-password-hash"

    con = ProfileController(dao, mock_pauth)

    with pytest.raises(HTTPException) as excpt:
        con.update_password(uid, "old-password", "new-password")

    assert_http_exception(excpt, cexcpt.USER_UPDATE_FAILED_EXCEPTION)

    mock_pauth.verify_password.assert_called_once()
    mock_pauth.hash_password.assert_called_once_with("new-password")


# Update Avatar

#happy
def test_update_avatar(user_dict):
    uid = user_dict["account_id"]
    new_avatar = user_dict["pfp_blob"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    db.mock_rowcount(1)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    result = con.update_avatar(uid, new_avatar)

    assert result is None

#404
def test_update_avatar_no_user(valid_jpeg):
    uid = 1

    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_avatar(uid, valid_jpeg)

    assert_http_exception(excpt, cexcpt.USER_NOT_FOUND_EXCEPTION)

#500
def test_update_avatar_update_fail(user_dict):
    uid = user_dict["account_id"]
    new_avatar = user_dict["pfp_blob"]

    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))

    # Update fails.
    db.mock_rowcount(0)

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_avatar(uid, new_avatar)

    assert_http_exception(excpt, cexcpt.USER_UPDATE_FAILED_EXCEPTION)

#422
def test_update_avatar_invalid_image():
    uid = 1
    invalid_image = b"not-a-valid-jpeg"

    db = FakeDatabase()

    dao = UserDao(db.get_connection())
    con = ProfileController(dao)

    with pytest.raises(HTTPException) as excpt:
        con.update_avatar(uid, invalid_image)

    assert_http_exception(excpt, cexcpt.INVALID_IMAGE_EXCEPTION)

