from typing import Annotated

from src.dao.user_dao import UserDao
from src.models.user import User
import src.httpexceptions as httpexceptions

from src.models.token import Token

from src.auth.session_auth import oauth2_scheme as oauth2_scheme
from src.auth.password_auth import PasswordAuth
from src.auth.session_auth import SessionAuth

"""Initial stub for login operations. Subject to change"""
class LoginController:

    def __init__(self, db_if : UserDao):
        # Acts as an interface to the database
        self.db_if = db_if
        #just construct each time for now
        self.password_auth = PasswordAuth()
        self.session_auth = SessionAuth()

    """Attempt to login as user"""
    def try_login(self, username : str, password : str) -> Token:
        #validate the user's credentials
        user = self._authenticate_user(username, password)

        if not user:
            raise httpexceptions.USER_DETAILS
        
        token = self.session_auth.create_access_token(user.id)

        return Token(access_token=token, token_type="bearer")


    """Attempt to perform registration"""
    def try_register(self, username : str, password : str) -> Token:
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

