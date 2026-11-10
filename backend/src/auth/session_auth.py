from src.models.user import User
from fastapi import Depends, Cookie, HTTPException
import src.http_exceptions as http_exceptions
from fastapi.security import OAuth2PasswordBearer
from typing import Annotated
from src.dao.user_dao import UserDao
import src.dao.daos as daos
from src.config import config
from datetime import timedelta, datetime, timezone
import jwt
from jwt import InvalidTokenError

#passes a token back to dependent callers
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

"""Implements the token component of authentication"""
class SessionAuth:
    #jwt variables
    SECRET_KEY = config.jwt_secret_key
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 60

    """Create an access token containing the user's id in the database and an expiry time"""
    def create_access_token(self, user_id : int, expires_delta : 'timedelta|None' = None):
        #set expiry time for the token. Default is 60 minutes
        if expires_delta:
            expire = datetime.now(timezone.utc) + expires_delta
        else:
            expire = datetime.now(timezone.utc) + timedelta(minutes=self.ACCESS_TOKEN_EXPIRE_MINUTES)

        #encode the user id into the token using the given secret key and algorithm
        to_encode = ({"sub" : str(user_id), "exp": expire})
        encoded_jwt = jwt.encode(to_encode, self.SECRET_KEY, algorithm=self.ALGORITHM)

        return encoded_jwt

    """Decode a given token, returning the user's id in the database if valid"""
    def decode_token(self, token : str) -> int|None:
        #decode raises an exception. as does an invalid int conversion.
        try:
            #Decode the token using given secret key and algorithm
            payload = jwt.decode(token, self.SECRET_KEY, algorithms=[self.ALGORITHM])

            #retrieve the user's id
            user_id = payload.get("sub")

            if user_id is None:
                return None

            #and return it as an int
            return int(user_id)
        except (ValueError, InvalidTokenError): # pragma: no cover
            return None

def get_session() -> SessionAuth: # pragma: no cover
    return SessionAuth()

#retrieve a user based on their session token.
#if retrieval fails, raise a 401
def get_current_user(
        token : Annotated[str | None, Cookie(alias="access_token")],
        dao : Annotated[UserDao, Depends(daos.get_user_dao)],
        session: Annotated[SessionAuth, Depends(get_session)]
) -> User:

    #no token provided, so raise a 401
    if token is None:
        raise http_exceptions.CREDENTIALS_EXCEPTION

    #decode the retrieved token
    user_id = session.decode_token(token)

    #if None, decoding failed. Return an exception
    if user_id is None:
        raise http_exceptions.CREDENTIALS_EXCEPTION

    #Now, retrieve the associated user from the database
    user = dao.get_user_by_id(user_id)
    #If retrieval failed, user will be None. Return an exception
    if user is None:
        raise http_exceptions.CREDENTIALS_EXCEPTION
    #Finally, return the user's information
    return user

def get_current_user_or_guest(
        dao : Annotated[UserDao, Depends(daos.get_user_dao)],
        session: Annotated[SessionAuth, Depends(get_session)],
        token : Annotated[str | None, Cookie(alias="access_token")] = None
    ) -> User:
    
    try:
        return get_current_user(token, dao, session)
    except HTTPException:
        return None