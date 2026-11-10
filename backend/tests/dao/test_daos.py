from src.dao.favourite_dao import FavouriteDao
from src.dao.user_dao import UserDao
from src.dao.comment_dao import CommentDao
from src.dao.ingredient_dao import IngredientDao
from src.dao.like_dao import LikeDao
from src.dao.recipe_dao import RecipeDao
from src.dao.step_dao import StepDao
import src.dao.daos as daos
from tests.fakes.fake_database import FakeDatabase
from fastapi import Depends, FastAPI
import pytest


"""Test dao factory"""
@pytest.mark.parametrize("factory, expected_dao", [
    (daos.get_user_dao, UserDao),
    (daos.get_comment_dao, CommentDao),
    (daos.get_ingredient_dao, IngredientDao),
    (daos.get_like_dao, LikeDao),
    (daos.get_favourite_dao, FavouriteDao),
    (daos.get_recipe_dao, RecipeDao),
    (daos.get_step_dao, StepDao),
])
def test_get_dao(factory, expected_dao):
    db = FakeDatabase()
    conn = db.get_connection()

    dao = factory(conn)

    #ensure we successfully create the correct DAO
    assert isinstance(dao, expected_dao)
    #ensure the dao uses the supplied connection
    assert dao._conn is conn
