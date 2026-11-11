from typing import Annotated
from fastapi import Depends
from src.dao.user_dao import UserDao
from src.dao.recipe_dao import RecipeDao
import src.dao.daos as daos
from src.controller.login_controller import LoginController
from src.controller.recipe_controller import RecipeController
from src.controller.profile_controller import ProfileController

#return a login controller
def get_login_controller(dao : Annotated[UserDao, Depends(daos.get_user_dao)]) -> LoginController:
    return LoginController(dao)

#return a recipe controller
def get_recipe_controller(dao : Annotated[RecipeDao, Depends(daos.get_recipe_dao)]) -> RecipeController:
    return RecipeController(dao)

#return a profile controller
def get_profile_controller(dao : Annotated[UserDao, Depends(daos.get_user_dao)]) -> ProfileController:
    return ProfileController(dao)
