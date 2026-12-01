from src.dao.user_dao import UserDao
from src.models.user import UserProfile, UserPreferences
import src.http_exceptions as http_exceptions
from src.auth.password_auth import PasswordAuth
import src.utils.image as imgUtil

"""Manages profile management logic"""
class ProfileController:

    def __init__(
            self, 
            db_if : UserDao,
            password_auth : PasswordAuth | None = None
        ):
        # Acts as an interface to the database
        self.db_if = db_if
        # Make injectable
        self.password_auth = password_auth if password_auth is not None else PasswordAuth()

    """
    Get user's profile information
    Raises 404
    """
    def get_profile(self, user_id : int) -> UserProfile|None:
        user = self.db_if.get_user_by_id(user_id)

        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        return UserProfile(user_id=user.account_id, 
                           username=user.username
                           )

    """
    Get user's profile picture
    Raises 404
    """
    def get_profile_avatar(self, user_id : int) -> bytes | None:
        user = self.db_if.get_user_by_id(user_id)

        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        return user.pfp_blob

    """
    Update a user's profile with supplied arguments
    Raises 404, 409, 500
    """
    def update_profile(self, user_id : int, 
                       username : str|None = None):

        #retrieve existing user information
        user = self.db_if.get_user_by_id(user_id)

        #fail if not found
        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        #and fail if username already exists
        if self.db_if.get_user_by_username(username) is not None and username != user.username:
            raise http_exceptions.USERNAME_EXISTS_EXCEPTION

        #set modified values
        if username is not None:
            user.username = username

        #commit to database, raise if we fail for whatever reason.
        if not self.db_if.update_user(user):
            raise http_exceptions.USER_UPDATE_FAILED_EXCEPTION

        #and return to caller
        return UserProfile(
            user_id=user.account_id,
            username=user.username
        )

    def get_preferences(self, user_id: int):
        # retrieve existing user information
        user = self.db_if.get_user_by_id(user_id)

        # fail if not found
        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        #and return preferences
        return UserPreferences(
            user_id=user.account_id,
            dark_mode=user.dark_mode,
            units=user.units
        )
    
    """
    Update a user's preferences with supplied arguments.
    Raises 404, 500
    """
    def update_preferences(
        self,
        user_id: int,
        dark_mode: bool | None = None,
        units: str | None = None
    ):
        # retrieve existing user information
        user = self.db_if.get_user_by_id(user_id)

        # fail if not found
        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        # update supplied preferences
        if dark_mode is not None:
            user.dark_mode = dark_mode

        if units is not None:
            user.units = units

        # commit to database
        if not self.db_if.update_user(user):
            raise http_exceptions.USER_UPDATE_FAILED_EXCEPTION

        # return updated preferences
        return UserPreferences(
            user_id=user.account_id,
            dark_mode=user.dark_mode,
            units=user.units
        )

    """
    Update a user's password
    Raises 401, 404, 500
    """
    def update_password(
        self,
        user_id: int,
        current_password: str,
        new_password: str
    ):
        
        user = self.db_if.get_user_by_id(user_id)

        #failed to retrieve user
        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        #check entered current password against stored hash
        if not self.password_auth.verify_password(
            current_password,
            user.password_hash
        ):
            raise http_exceptions.INVALID_PASSWORD_EXCEPTION

        #hash for storage
        user.password_hash = self.password_auth.hash_password(new_password)

        #and update
        if not self.db_if.update_user(user):
            raise http_exceptions.USER_UPDATE_FAILED_EXCEPTION
        
    """
    Update a user's avatar
    Raises 404, 500
    """
    def update_avatar(
            self,
            user_id : int,
            pfp_blob : bytes
    ):
        if not imgUtil.validate_jpeg(pfp_blob):
            raise http_exceptions.INVALID_IMAGE_EXCEPTION
        
        #retrieve
        user = self.db_if.get_user_by_id(user_id)

        if user is None:
            raise http_exceptions.USER_NOT_FOUND_EXCEPTION

        #reassign
        user.pfp_blob = pfp_blob

        #update
        if not self.db_if.update_user(user):
            raise http_exceptions.USER_UPDATE_FAILED_EXCEPTION


