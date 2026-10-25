from src.models.user import User
from src.models.token import Token
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from typing import Annotated
from src.dao.user_dao import UserDao
import src.dao.daos as daos
from src.config import Config

#passes a token back to dependent callers
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

#retrieve a user based on their session token.
def get_current_user(
        token : Annotated[str, Depends(oauth2_scheme)],
        dao : Annotated[UserDao, Depends(daos.get_user_dao)],
) -> 'User|None':
    session = SessionAuth()
    user_id = session.decode_token(token)
    return dao.get_user(user_id)

class SessionAuth:
    #jwt variables
    SECRET_KEY = Config().jwt_secret_key
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = 60

    #decode the jwt token
    def decode_token(token : str) -> int:
        id = 1
        return id
