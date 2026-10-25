from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from src.dao.user_dao import UserDao
from src.models.user import User
from datetime import timedelta, datetime, timezone
from backend.src.auth.session_auth import oauth2_scheme as oauth2_scheme

import jwt
from jwt.exceptions import InvalidTokenError
from src.config import Config
from src.auth.password_auth import PasswordAuth

"""Initial stub for login operations. Subject to change"""
class LoginController:

    def __init__(self, db_if : UserDao):
        # Acts as an interface to the database
        self.db_if = db_if
        #just construct each time for now
        self.password_auth = PasswordAuth()
        self.session_auth = SessionAuth()

    """Attempt to login as user"""
    def try_login(self, username : str, password : str) -> bool:
        user = self._authenticate_user(username, password)
        if not user:
            return False

    """Attempt to perform registration"""
    def try_register(self, username : str, password : str) -> bool:
        pass


    def _authenticate_user(self, username : str, password : str) -> 'User|None':
        #make sure we're using the correct overload
        username = str(username)
        user : User = self.db_if.get_user(username)

        if not user:
            self.password_auth.verify_unknown_user(password)
            return None
        if not self.password_auth.verify_password(password, user.hashed_password):
            return None
        return user

    def _create_access_token(self, data : dict, expires_delta : 'timedelta|None' = None):
        to_encode = data.copy()

        if expires_delta:
            expire = datetime.now(timezone.utc) + expires_delta
        else:
            expire = datetime.now(timezone.utc) + timedelta(minutes=15)

        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, self.SECRET_KEY, algorithm=self.ALGORITHM)
        return encoded_jwt