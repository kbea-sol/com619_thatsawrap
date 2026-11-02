from src.dao.user_dao import UserDao
from src.models.user import User
import src.http_exceptions as http_exceptions

from src.models.token import Token

from src.auth.session_auth import oauth2_scheme as oauth2_scheme
from src.auth.password_auth import PasswordAuth
from src.auth.session_auth import SessionAuth

"""Manages login and registration logic"""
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

    """
    Attempt to login as user
    
    Returns a JWT token on success, else a 401 exception will be raised
    (Unauthorised)
    """
    def try_login(self, username : str, password : str) -> Token:
        #validate the user's credentials
        user = self._authenticate_user(username, password)

        if not user:
            raise http_exceptions.USER_DETAILS_EXCEPTION
        
        token = self.session_auth.create_access_token(user.account_id)

        return Token(access_token=token, token_type="bearer")


    """
    Attempt to perform registration
    
    Returns a JWT token on success, to be used by the frontend to log the user in
    after registration.
    Raises a 409 exception on failure.
    """
    def try_register(self, username : str, password : str) -> Token:
        #validate the user's credentials
        user = self._create_user(username, password)

        #validation, return exception to frontend if invalid
        if not user:
            raise http_exceptions.USERNAME_EXISTS_EXCEPTION

        #create an access token using the generated user id
        token = self.session_auth.create_access_token(user.account_id)

        #and return token to frontend
        return Token(access_token=token, token_type="bearer")

    def _create_user(self, username : str, password : str) -> 'User|None':
        #hash the password
        password_hash = self.password_auth.hash_password(password)

        #create the user
        user = self.db_if.create_user(username, password_hash)

        return user

    def _authenticate_user(self, username : str, password : str) -> 'User|None':
        #convert for safety
        username = str(username)
        user : User = self.db_if.get_user_by_username(username)

        #if we didn't get a valid user, perform the verification operation with a dummied key for security
        if not user:
            self.password_auth.verify_unknown_user(password)
            return None
        #else, verify as normal
        if not self.password_auth.verify_password(password, user.password_hash):
            return None
        
        return user

