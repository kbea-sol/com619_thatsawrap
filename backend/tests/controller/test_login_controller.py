from src.controller.login_controller import LoginController
from src.dao.user_dao import UserDao
from tests.fakes.fake_database import FakeDatabase
from src.models.token import Token
from unittest.mock import MagicMock
from src.auth.password_auth import PasswordAuth
from src.auth.session_auth import SessionAuth
import src.http_exceptions as cexcpt
import pytest
from fastapi import HTTPException

#test a successful login
def test_try_login(user_dict):
    #test values
    uid = user_dict["account_id"]
    username = user_dict["username"]
    password = "test-password"

    password_hash = user_dict["password_hash"]

    test_token = "test-token"

    #setup mock db result
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #mock auth components
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_sauth = MagicMock(spec=SessionAuth)

    mock_pauth.verify_password.return_value = True
    mock_sauth.create_access_token.return_value = test_token

    #pass into controller
    con = LoginController(dao, mock_pauth, mock_sauth)

    #perform the method call
    token = con.try_login(username, password)

    #ensure correct return value
    assert isinstance(token, Token)
    assert token.access_token == test_token and token.token_type == "bearer"

    #and ensure that auth handlers are correctly called with the intended parameters
    mock_pauth.verify_password.assert_called_once_with(
        password,
        password_hash
    )
    mock_sauth.create_access_token.assert_called_once_with(uid)

#test a successful login
def test_try_login_bad_pass(user_dict):
    #test values
    uid = user_dict["account_id"]
    username = user_dict["username"]
    password = "test-password"

    password_hash = user_dict["password_hash"]

    test_token = "test-token"

    #setup mock db result
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #mock auth components
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_sauth = MagicMock(spec=SessionAuth)

    mock_pauth.verify_password.return_value = False

    #pass into controller
    con = LoginController(dao, mock_pauth, mock_sauth)

    #perform the method call
    with pytest.raises(HTTPException) as excpt:
        con.try_login(username, password)

    info = excpt.value

    assert info.status_code == cexcpt.USER_DETAILS_EXCEPTION.status_code
    assert info.detail == cexcpt.USER_DETAILS_EXCEPTION.detail
    assert info.headers == cexcpt.USER_DETAILS_EXCEPTION.headers

    mock_pauth.verify_password.assert_called_once_with(
        password,
        password_hash
    )

#test a successful login
def test_try_login_bad_user(user_dict):
    #test values
    uid = user_dict["account_id"]
    username = user_dict["username"]
    password = "test-password"

    password_hash = user_dict["password_hash"]

    test_token = "test-token"

    #setup mock db result
    db = FakeDatabase()
    db.mock_fetchone(None)
    dao = UserDao(db.get_connection())

    #mock auth components
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_sauth = MagicMock(spec=SessionAuth)

    #pass into controller
    con = LoginController(dao, mock_pauth, mock_sauth)

    #perform the method call
    with pytest.raises(HTTPException) as excpt:
        con.try_login(username, password)

    info = excpt.value

    assert info.status_code == cexcpt.USER_DETAILS_EXCEPTION.status_code
    assert info.detail == cexcpt.USER_DETAILS_EXCEPTION.detail
    assert info.headers == cexcpt.USER_DETAILS_EXCEPTION.headers

    mock_pauth.verify_unknown_user.assert_called_once_with(
        password
    )


def test_try_register(user_dict):
    uid = user_dict["account_id"]
    username = user_dict["username"]
    password = "test-password"

    password_hash = user_dict["password_hash"]

    test_token = "test-token"

    #setup mock db result
    # mock returning a valid user from INSERT operation
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #mock auth components
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_sauth = MagicMock(spec=SessionAuth)

    #mock returning our test token
    mock_sauth.create_access_token.return_value = test_token

    #pass into controller
    con = LoginController(dao, mock_pauth, mock_sauth)

    user_token = con.try_register(username, password)

    #verify we returned the expected test token
    assert user_token == Token(access_token=test_token, token_type="bearer")
    #that the password hashing method was called with the password as a parameter
    mock_pauth.hash_password.assert_called_once_with(password)
    #and that the session authenticator was correctly called with the expected uid
    mock_sauth.create_access_token.assert_called_once_with(uid)


def test_try_register_existing_username():
    username = "TestUser"
    password = "test-password"

    #setup mock db result
    # mock returning NONE from insert, meaning conflicting username
    db = FakeDatabase()
    db.mock_fetchone(None)
    dao = UserDao(db.get_connection())

    #mock auth components
    mock_pauth = MagicMock(spec=PasswordAuth)
    mock_sauth = MagicMock(spec=SessionAuth)

    #pass into controller
    con = LoginController(dao, mock_pauth, mock_sauth)


    #perform the method call, and assert we raised the correct exception
    with pytest.raises(HTTPException) as excpt:
        con.try_register(username, password)

    info = excpt.value

    assert info.status_code == cexcpt.USERNAME_EXISTS_EXCEPTION.status_code
    assert info.detail == cexcpt.USERNAME_EXISTS_EXCEPTION.detail
    assert info.headers == cexcpt.USERNAME_EXISTS_EXCEPTION.headers

    #ensure execution stopped here
    mock_sauth.create_access_token.assert_not_called()


