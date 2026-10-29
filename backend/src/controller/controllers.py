from typing import Annotated
from fastapi import Depends
from src.dao.user_dao import UserDao
import src.dao.daos as daos
from src.controller.login_controller import LoginController

#return a login controller
def get_login_controller(dao : Annotated[UserDao, Depends(daos.get_user_dao)]) -> LoginController:
    return LoginController(dao)