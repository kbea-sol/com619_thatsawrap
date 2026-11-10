import src.auth.session_auth as session
import pytest
from fastapi import HTTPException
import src.http_exceptions as cexcpt
from src.dao.user_dao import UserDao
from src.models.user import User
from tests.fakes.fake_database import FakeDatabase
from unittest.mock import MagicMock, patch
from datetime import timedelta, datetime
from pytest import MonkeyPatch
import jwt

def setup_config(monkeypatch : MonkeyPatch, key):
    class FakeConfig:
        secret_key = key

    monkeypatch.setattr(
        "src.auth.password_auth.config",
        FakeConfig
    )

def test_get_current_user(user_dict):
    #setup mock token
    token = "test-token"

    #setup mock db result
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #simulate returning the correct user
    mock_session = MagicMock(spec=session.SessionAuth)
    mock_session.decode_token.return_value = 1

    user = session.get_current_user(token, dao, mock_session)

    assert(user == User(**user_dict))

def test_get_current_user_no_token():
    db = FakeDatabase()
    dao = UserDao(db.get_connection())

    mock_session = MagicMock(spec=session.SessionAuth)

    with pytest.raises(HTTPException) as excpt:
        session.get_current_user(None, dao, mock_session)

    inf = excpt.value

    assert inf.status_code == cexcpt.CREDENTIALS_EXCEPTION.status_code
    assert inf.detail == cexcpt.CREDENTIALS_EXCEPTION.detail
    assert inf.headers == cexcpt.CREDENTIALS_EXCEPTION.headers

def test_get_current_user_invalid_token(user_dict):
    #setup mock token
    token = "test-token"

    #setup mock db result
    db = FakeDatabase()
    db.mock_fetchone(tuple(user_dict.values()))
    dao = UserDao(db.get_connection())

    #simulate returning the correct user
    mock_session = MagicMock(spec=session.SessionAuth)
    mock_session.decode_token.return_value = None

    with pytest.raises(HTTPException) as excpt:
        session.get_current_user(token, dao, mock_session)

    inf = excpt.value

    assert inf.status_code == cexcpt.CREDENTIALS_EXCEPTION.status_code
    assert inf.detail == cexcpt.CREDENTIALS_EXCEPTION.detail
    assert inf.headers == cexcpt.CREDENTIALS_EXCEPTION.headers

def test_get_current_user_fail_retrieval():
    #setup mock token
    token = "test-token"

    #setup mock db result
    db = FakeDatabase()
    db.mock_fetchone(None)
    dao = UserDao(db.get_connection())

    #simulate returning the correct user
    mock_session = MagicMock(spec=session.SessionAuth)
    mock_session.decode_token.return_value = 1

    with pytest.raises(HTTPException) as excpt:
        session.get_current_user(token, dao, mock_session)

    inf = excpt.value

    assert inf.status_code == cexcpt.CREDENTIALS_EXCEPTION.status_code
    assert inf.detail == cexcpt.CREDENTIALS_EXCEPTION.detail
    assert inf.headers == cexcpt.CREDENTIALS_EXCEPTION.headers

#test access token creation
def test_create_access_token(monkeypatch : MonkeyPatch):
    #set secret key
    key = "secret-key"
    setup_config(monkeypatch, key)

    #user id
    uid = 1

    #fake token to be 'returned' by jwt
    ret_token = "mock-token"

    #dictionary of passed in values to jwt encode
    snapshot = {}

    def mockEncode(toEncode, key, algorithm):
        snapshot["payload"] = toEncode
        snapshot["key"] = key
        snapshot["algorithm"] = algorithm
        return ret_token

    monkeypatch.setattr(jwt, "encode", mockEncode)

    auth = session.SessionAuth()
    token = auth.create_access_token(uid)

    #would be an improvement to validate the expiry time here too.

    #ensure we return jwt's encoded value
    assert token == ret_token
    #that the payload's 'sub' parameter contains a stringified version of the uid
    assert snapshot["payload"]["sub"] == str(uid)
    #that the payload's 'exp' parameter is a valid datetime
    assert isinstance(snapshot["payload"]["exp"], datetime)
    #that we are using SessionAuth's secret key
    assert snapshot["key"] == auth.SECRET_KEY
    #and that we are using the correct algorithm
    assert snapshot["algorithm"] == auth.ALGORITHM

#test access token creation (with a timedelta)
def test_create_access_token_delta(monkeypatch : MonkeyPatch):
    #set secret key
    key = "secret-key"
    setup_config(monkeypatch, key)

    uid = 1
    expires_delta = timedelta(minutes=30)

    #fake token to be 'returned' by jwt
    ret_token = "mock-token"

    #dictionary of passed in values to jwt encode
    snapshot = {}

    def mockEncode(toEncode, key, algorithm):
        snapshot["payload"] = toEncode
        snapshot["key"] = key
        snapshot["algorithm"] = algorithm
        return ret_token

    monkeypatch.setattr(jwt, "encode", mockEncode)

    auth = session.SessionAuth()
    token = auth.create_access_token(uid, expires_delta)

    #would be an improvement to validate the expiry time here too.

    #ensure we return jwt's encoded value
    assert token == ret_token
    #that the payload's 'sub' parameter contains a stringified version of the uid
    assert snapshot["payload"]["sub"] == str(uid)
    #that the payload's 'exp' parameter is a valid datetime
    assert isinstance(snapshot["payload"]["exp"], datetime)
    #that we are using SessionAuth's secret key
    assert snapshot["key"] == auth.SECRET_KEY
    #and that we are using the correct algorithm
    assert snapshot["algorithm"] == auth.ALGORITHM

#test successful decode of a token
def test_decode_token(monkeypatch : MonkeyPatch):
    #set secret key
    key = "secret-key"
    setup_config(monkeypatch, key)

    token = "test-token"

    uid = 1

    #dictionary of passed in values to jwt decode
    snapshot = {}

    #mock return value from decode
    ret_payload = {"sub" : str(uid), "exp" : datetime.now() + timedelta(minutes=20)}

    def mockDecode(token, key, algorithms):
        snapshot["token"] = token
        snapshot["key"] = key
        snapshot["algorithms"] = algorithms
        return ret_payload

    monkeypatch.setattr(jwt, "decode", mockDecode)

    auth = session.SessionAuth()
    payload = auth.decode_token(token)

    #assert correct inputs into decode
    assert snapshot["token"] == token
    assert snapshot["key"] == auth.SECRET_KEY
    assert snapshot["algorithms"] == [auth.ALGORITHM]

    #expect to return user's id
    assert payload == uid

#test successful decode of a token
def test_decode_token_bad_user(monkeypatch : MonkeyPatch):
    #set secret key
    key = "secret-key"
    setup_config(monkeypatch, key)

    token = "test-token"

    uid = 1

    #dictionary of passed in values to jwt decode
    snapshot = {}

    #mock return value from decode, failure to retrieve id
    ret_payload = {"sub" : None, "exp" : datetime.now() + timedelta(minutes=20)}

    def mockDecode(token, key, algorithms):
        snapshot["token"] = token
        snapshot["key"] = key
        snapshot["algorithms"] = algorithms
        return ret_payload

    monkeypatch.setattr(jwt, "decode", mockDecode)

    auth = session.SessionAuth()

    #should be none
    payload = auth.decode_token(token)
    assert payload == None


def test_get_current_user_or_guest_returns_user():
    mock_dao = MagicMock()
    mock_session = MagicMock()
    mock_user = MagicMock()

    with patch(
        "src.auth.session_auth.get_current_user",
        return_value=mock_user
    ) as mock_get_user:

        # Retrieve the current user
        result = session.get_current_user_or_guest(
            mock_dao,
            mock_session,
            "valid_token"
        )

        # Check the correct arguments were passed
        mock_get_user.assert_called_once_with(
            "valid_token",
            mock_dao,
            mock_session
        )

        # Check the user was returned
        assert result is mock_user


def test_get_current_user_or_guest_returns_none_for_guest():
    mock_dao = MagicMock()
    mock_session = MagicMock()

    with patch(
        "src.auth.session_auth.get_current_user",
        side_effect=HTTPException(status_code=401)
    ) as mock_get_user:

        # Attempt to retrieve the current user
        result = session.get_current_user_or_guest(
            mock_dao,
            mock_session,
            "invalid_token"
        )

        # Check the correct arguments were passed
        mock_get_user.assert_called_once_with(
            "invalid_token",
            mock_dao,
            mock_session
        )

        # Check the guest result
        assert result is None