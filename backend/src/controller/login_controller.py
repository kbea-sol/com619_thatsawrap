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
        
        token = self.session_auth.create_access_token(user.id)

        return Token(access_token=token, token_type="bearer")


    """
    Attempt to perform registration
    
    Returns a JWT token on success, to be used to automatically log
    the user in.
    Else, a TBD exception will be raised, captured, and inform the user that
    registration was unsuccessful

    Possible Errors (suggestions):
    409 Conflict                - errors sent to the client so that a user might be able to resolve a conflict and resubmit the request.
    500 Internal Server Error   - indicates that the server encountered an unexpected condition that prevented it from fulfilling the request. 
    422 Unprocessable Content   - status code indicates that the server understood the content type of the request content, 
                                    and the syntax of the request content was correct, but it was unable to process the contained instructions.
    """
    def try_register(self, username : str, password : str) -> Token:
        #validate the user's credentials
        user = self._create_user(username, password)

        #validation, return exception to frontend if invalid
        if not user:
            raise http_exceptions.USERNAME_EXISTS_EXCEPTION

        #create an access token using the generated user id
        token = self.session_auth.create_access_token(user.id)

        #and return token to frontend
        return Token(access_token=token, token_type="bearer")

    def _create_user(self, username : str, password : str) -> 'User|None':
        #hash the password
        hashed_password = self.password_auth.hash_password(password)

        #create the user
        user = self.db_if.create_user(username, hashed_password)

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
        if not self.password_auth.verify_password(password, user.hashed_password):
            return None
        
        return user

