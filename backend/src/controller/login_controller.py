from typing import Annotated

from src.dao.user_dao import UserDao
from src.models.user import User
import src.http_exceptions as http_exceptions

from src.models.token import Token

from src.auth.session_auth import oauth2_scheme as oauth2_scheme
from src.auth.password_auth import PasswordAuth
from src.auth.session_auth import SessionAuth

"""Initial stub for login operations. Subject to change"""
class LoginController:

    def __init__(
            self, 
            db_if : UserDao,
            password_auth : 'PasswordAuth|None' = None,
            session_auth : 'SessionAuth|None' = None
        ):
        # Acts as an interface to the database
        self.db_if = db_if
        # Make injectable
        self.password_auth = password_auth if password_auth is not None else PasswordAuth()
        self.session_auth = session_auth if session_auth is not None else SessionAuth()

    """Attempt to login as user"""
    def try_login(self, username : str, password : str) -> Token:
        #validate the user's credentials
        user = self._authenticate_user(username, password)

        if not user:
            raise http_exceptions.USER_DETAILS
        
        token = self.session_auth.create_access_token(user.id)

        return Token(access_token=token, token_type="bearer")


    """Attempt to perform registration"""
    def try_register(self, username : str, password : str) -> Token:
        pass

    def _authenticate_user(self, username : str, password : str) -> 'User|None':
        #convert for safety
        username = str(username)
        user : User = self.db_if.get_user_by_username(username)

        if not user:
            self.password_auth.verify_unknown_user(password)
            return None
        if not self.password_auth.verify_password(password, user.hashed_password):
            return None
        return user

