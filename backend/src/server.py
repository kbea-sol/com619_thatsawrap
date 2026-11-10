import os
import sys
import base64


import uvicorn
from fastapi import FastAPI, Depends, Response
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.encoders import jsonable_encoder
from typing import Annotated

from src.dao.recipe_dao import RecipeDao
from src.models.recipe import Recipe
from src.models.user import UserProfile, User, UserProfileUpdate, PasswordUpdate
from src.models.login import LoginResponse
from src.controller.login_controller import LoginController
from src.controller.profile_controller import ProfileController
from src.dao import daos
import src.controller.controllers as controllers
import src.auth.session_auth as session_auth
import psycopg

import src.dal as dal


DEBUG = os.environ.get("DEBUG", "false").lower() == "true"

app = FastAPI(debug=DEBUG)


@app.get("/")
def read_root(): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.post("/api/auth/register")
def register(
    response : Response,
    controller : Annotated[LoginController, Depends(controllers.get_login_controller)],
    form_data : Annotated[OAuth2PasswordRequestForm, Depends()]
) -> LoginResponse:
    token = controller.try_register(form_data.username, form_data.password)

    response.set_cookie(
        key="access_token",
        value=token.access_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=3600,
        path="/"
    )
    return {"message" : "Registration successful"}


"""Return a JWT token, to be used by the browser"""
@app.post("/api/auth/login")
def login(
    response : Response,
    controller : Annotated[LoginController, Depends(controllers.get_login_controller)],
    form_data : Annotated[OAuth2PasswordRequestForm, Depends()]
) -> LoginResponse: 
    token = controller.try_login(form_data.username, form_data.password)

    response.set_cookie(
        key="access_token",
        value=token.access_token,
        httponly=True,
        secure=True,
        samesite="lax",
        max_age=3600,
        path="/"
    )
    return {"message" : "Login successful"}

@app.post("/api/auth/logout")
def logout(
    response : Response
) -> LoginResponse:
    response.delete_cookie(
        key="access_token",
        httponly=True,
        secure=True,
        samesite="lax",
        path="/"
    )
    return {"message" : "Logged out successfully"}

#https://fastapi.tiangolo.com/tutorial/response-model/#add-an-output-model
# We don't want to put the password in the response, so use UserPD
@app.get("/api/users/me", response_model=UserProfile)
def get_me(
    user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    return controller.get_profile(user.account_id)


@app.patch("/api/users/me")
def update_me(
    update: UserProfileUpdate,
    current_user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    return controller.update_profile(
        user_id=current_user.account_id,
        username=update.username,
        dark_mode=update.dark_mode,
        units=update.units
    )

@app.patch("/api/users/me/password")
def update_password(
    update: PasswordUpdate,
    current_user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    controller.update_password(
        user_id=current_user.account_id,
        current_password=update.current_password,
        new_password=update.new_password
    )

    return {"detail" : "Password updated successfully"}


@app.post("/api/users/me/avatar")
def upload_avatar(): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.get("/api/users/{user_id}/avatar")
def get_user_avatar(user_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # separate endpoint for getting the photo, as having a large file in the payload could slow the response down
    # implementation yet to be done
    pass


@app.get("/api/recipes")
def list_recipes(privacy: str = "public", is_favourite: bool = False): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # is_favourite might not be necessary but included for now
    # implementation yet to be done
    pass


@app.post("/api/recipes")
def create_recipe(): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.get("/api/recipes/{recipe_id}")
def get_recipe(
        recipe_id: int, 
        dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
    ) -> Recipe:
    recipe = dao.get_recipe_by_id(recipe_id)


    return jsonable_encoder(
        recipe,
        custom_encoder={
            bytes: lambda value: base64.b64encode(value).decode("utf-8")
        }
    )


@app.put("/api/recipes/{recipe_id}")
def update_recipe(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.delete("/api/recipes/{recipe_id}")
def delete_recipe(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.post("/api/recipes/{recipe_id}/photo")
def upload_recipe_photo(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.get("/api/recipes/{recipe_id}/photo")
def get_recipe_photo(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # separate endpoint for getting the photo, as having a large file in the payload could slow the response down
    # implementation yet to be done
    pass


@app.put("/api/recipes/{recipe_id}/like")
def like_recipe(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.delete("/api/recipes/{recipe_id}/like")
def unlike_recipe(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.put("/api/recipes/{recipe_id}/favourite")
def favourite_recipe(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.delete("/api/recipes/{recipe_id}/favourite")
def unfavourite_recipe(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.get("/api/recipes/{recipe_id}/comments")
def list_comments(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.post("/api/recipes/{recipe_id}/comments")
def add_comment(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.put("/api/comments/{comment_id}")
def edit_comment(comment_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.delete("/api/comments/{comment_id}")
def delete_comment(comment_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


def main(argv=sys.argv[1:]): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    try:
        uvicorn.run("server:app", host="0.0.0.0", port=3001, reload=DEBUG)
    except KeyboardInterrupt:
        pass

if __name__ == "__main__": # pragma: no cover 
    main()