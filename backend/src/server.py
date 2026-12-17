import os
import sys
import base64


import uvicorn
import json
import logging
from fastapi import FastAPI, Depends, Response, Form, File, UploadFile, Request, Query
from fastapi.responses import JSONResponse
from fastapi.exceptions import ResponseValidationError
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.encoders import jsonable_encoder
from typing import Annotated, Literal

from src.dao.comment_dao import CommentDao
from src.dao.recipe_dao import RecipeDao
from src.models.requests.comment_request import CommentRequest
from src.models.requests.recipe_request import RecipeRequest
from src.models.requests.ingredient_request import IngredientRequest
from src.models.responses.common_response import CommonResponse
from src.models.responses.recipe_response import RecipeResponse
from src.models.ingredient import Ingredient
from src.models.step import Step
from src.dao.like_dao import LikeDao
from src.dao.favourite_dao import FavouriteDao
from src.dao.measurement_unit_dao import MeasurementUnitDao
from src.models.user import User
from src.models.recipe import Recipe
from src.models.user import User, UserProfile, UserProfileUpdate, UserPreferences, UserPreferencesUpdate, PasswordUpdate
from src.models.login import LoginResponse
from src.controller.login_controller import LoginController
from src.controller.profile_controller import ProfileController
from src.dao import daos
import src.controller.controllers as controllers
import src.auth.session_auth as session_auth
import src.http_exceptions as http_exceptions

logger = logging.getLogger(__name__)

DEBUG = os.environ.get("DEBUG", "false").lower() == "true"


# sets up azure application insights if a connection string is set
def setup_monitoring(app):
    connection_string = os.environ.get("APPLICATIONINSIGHTS_CONNECTION_STRING")
    if connection_string is None:
        return

    from azure.monitor.opentelemetry import configure_azure_monitor
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
    configure_azure_monitor(connection_string=connection_string)

    # fastapi was imported before the instrumentor could patch it,
    # so instrument the app instance directly instead
    FastAPIInstrumentor.instrument_app(app)


app = FastAPI(debug=DEBUG)

setup_monitoring(app)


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
# We don't want to put the password in the response, so use
@app.get("/api/users/me", response_model=UserProfile)
def get_me(
    user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    return controller.get_profile(user.account_id)


@app.patch("/api/users/me", response_model=UserProfile)
def update_me(
    update: UserProfileUpdate,
    current_user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    return controller.update_profile(
        user_id=current_user.account_id,
        username=update.username
    )

@app.get("/api/users/preferences", response_model=UserPreferences)
def get_preferences(
    current_user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    return controller.get_preferences(
        user_id=current_user.account_id
    )

@app.patch("/api/users/preferences", response_model=UserPreferences)
def update_preferences(
    update: UserPreferencesUpdate,
    current_user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    return controller.update_preferences(
        user_id=current_user.account_id,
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
async def upload_avatar(
    current_user: Annotated[User, Depends(session_auth.get_current_user)],
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)],
    pfp_blob: Annotated[UploadFile | None, File()] = None
): 
    blob = await pfp_blob.read()

    controller.update_avatar(
        user_id=current_user.account_id,
        pfp_blob=blob
    )

    return {"detail" : "Avatar updated successfully"}


@app.get("/api/users/{user_id}/avatar")
def get_user_avatar(
    user_id : int,
    controller: Annotated[ProfileController, Depends(controllers.get_profile_controller)]
):
    avatar = controller.get_profile_avatar(user_id=user_id)

    #failed to find an avatar
    if avatar is None:
        raise http_exceptions.USER_PFP_NOT_FOUND_EXCEPTION

    #always return as jpeg. convertImage on frontend converts to jpeg, and we validate in the controller on POST
    return Response(
        content=avatar,
        media_type="image/jpeg"
    )


# helper for recipes
def check_recipe_access(recipe: Recipe, user: User | None):
    """
    Private recipes can only be accessed by their owner.
    Public recipes can be accessed by anyone.
    """
    if recipe.is_private:
        if user is None or user.account_id != recipe.created_by_account:
            raise http_exceptions.FORBIDDEN_EXCEPTION

@app.get("/api/recipes")
def list_recipes(dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]):
    recipe = dao.get_all_public_recipes()

    return jsonable_encoder(
        recipe,
        custom_encoder={
            bytes: lambda value: base64.b64encode(value).decode("utf-8")
        }
    )


@app.post("/api/create-recipe")
async def create_recipe(
    user: Annotated[User, Depends(session_auth.get_current_user)],
    recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)],
    title_in: Annotated[str, Form(...)],
    is_private_in: Annotated[bool, Form(...)],
    ingredients_in: Annotated[str, Form(...)],
    steps_in: Annotated[str, Form(...)],
    image_in: Annotated[UploadFile | None, File()] = None
):
    try:
        ingredients_data = json.loads(ingredients_in)
        steps_data = json.loads(steps_in)
        
        image_data = await image_in.read() if image_in else None

        recipe = RecipeRequest(
            title=title_in,
            image_blob=image_data,
            is_private=is_private_in,
            ingredients=[IngredientRequest(**ingredient) for ingredient in ingredients_data],
            steps=[Step(**step) for step in steps_data],
        )
    except Exception as e:
        raise http_exceptions.INVALID_RECIPE_DETAILS
    try:
        created_recipe_id = recipe_dao.create_recipe(recipe, user.account_id)
    except Exception as e:
        print(f"Exception: {e}")
        raise http_exceptions.INVALID_RECIPE_DETAILS

    return created_recipe_id


@app.get("/api/recipes/{recipe_id}")
def get_recipe(
        recipe_id: int,
        recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)],
        user: Annotated[User|None, Depends(session_auth.get_current_user_or_guest)],
        like_dao: Annotated[LikeDao, Depends(daos.get_like_dao)],
        favourite_dao: Annotated[FavouriteDao, Depends(daos.get_favourite_dao)],
    ) -> RecipeResponse:

    # Get the account ID
    account_id = None
    if user:
        account_id = user.account_id

    # Get the recipe
    recipe = recipe_dao.get_recipe_by_id(recipe_id)

    # Check the privacy settings
    check_recipe_access(recipe, user)

    recipe_response = RecipeResponse(
        recipe = recipe,
        is_liked_by_current_user = like_dao.is_recipe_liked_by_user(recipe_id, account_id),
        is_favourited_by_current_user = favourite_dao.is_recipe_favourited_by_user(recipe_id, account_id),
        is_owned_by_current_user = recipe.created_by_account == account_id
    )

    return jsonable_encoder(
        recipe_response,
        custom_encoder={
            bytes: lambda value: base64.b64encode(value).decode("utf-8")
        }
    )

@app.get("/api/user/recipes") 
def get_user_recipe(
        user: Annotated[User, Depends(session_auth.get_current_user)],
        dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
    ):
    recipe = dao.get_all_user_recipes(user.account_id)

    return jsonable_encoder(
        recipe,
        custom_encoder={
            bytes: lambda value: base64.b64encode(value).decode("utf-8")
        }
    )

@app.get("/api/user/favourite/recipes") 
def get_user_favourite_recipe(
        user: Annotated[User, Depends(session_auth.get_current_user)],
        dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
    ):
    recipe = dao.get_users_favourite_recipes(user.account_id)

    return jsonable_encoder(
        recipe,
        custom_encoder={
            bytes: lambda value: base64.b64encode(value).decode("utf-8")
        }
    )

@app.put("/api/recipes/{recipe_id}/edit")
async def update_recipe(
    recipe_id: int,
    recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)],
    user: Annotated[User, Depends(session_auth.get_current_user)],
    title_in: Annotated[str, Form(...)],
    is_private_in: Annotated[bool, Form(...)],
    ingredients_in: Annotated[str, Form(...)],
    steps_in: Annotated[str, Form(...)],
    image_in: Annotated[UploadFile|None, File()] = None
    ):

    account_id = user.account_id

    # Get the current recipe
    current_recipe = recipe_dao.get_recipe_by_id(recipe_id)

    # Check the privacy settings
    if account_id != current_recipe.created_by_account:
        raise http_exceptions.FORBIDDEN_EXCEPTION

    # Read the data for each json input
    ingredients_data = json.loads(ingredients_in)
    steps_data = json.loads(steps_in)

    if image_in is not None:
        image_data = await image_in.read() if image_in else None
    else:
        image_data = current_recipe.image_blob

    # Create the RecipeRequest
    recipe = RecipeRequest(
        title=title_in,
        image_blob=image_data,
        is_private=is_private_in,
        ingredients=[IngredientRequest(**ingredient) for ingredient in ingredients_data],
        steps=[Step(**step) for step in steps_data],
    )

    # Update the recipe
    try:
        updated_recipe_id = recipe_dao.edit_recipe(recipe, recipe_id)
    except Exception as e:
        print(f"Exception: {e}")
        raise http_exceptions.INVALID_RECIPE_DETAILS

    return updated_recipe_id


@app.delete("/api/recipes/{recipe_id}")
def delete_recipe(
    recipe_id: int,
    recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)],
    user: Annotated[User, Depends(session_auth.get_current_user)]
) -> CommonResponse: 
    #Extract user id
    account_id = user.account_id

    # Grab the recipe
    current_recipe = recipe_dao.get_recipe_by_id(recipe_id)

    # Check the privacy settings
    if account_id != current_recipe.created_by_account:
        raise http_exceptions.FORBIDDEN_EXCEPTION

    # and delete
    result = recipe_dao.delete_recipe_by_id(recipe_id)

    return CommonResponse(success=result, message="")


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
def like_recipe(
        recipe_id: int,
        user: Annotated[User, Depends(session_auth.get_current_user)],
        like_dao: Annotated[LikeDao, Depends(daos.get_like_dao)],
        recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
    ) -> CommonResponse:

    recipe = recipe_dao.get_recipe_by_id(recipe_id)

    check_recipe_access(recipe, user)

    result = like_dao.like_recipe(recipe_id, user.account_id)

    return CommonResponse(
        success=result, 
        message=""
    )


@app.delete("/api/recipes/{recipe_id}/like")
def unlike_recipe(
        recipe_id: int,
        user: Annotated[User, Depends(session_auth.get_current_user)],
        like_dao: Annotated[LikeDao, Depends(daos.get_like_dao)],
        recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
    ) -> CommonResponse:

    recipe = recipe_dao.get_recipe_by_id(recipe_id)

    check_recipe_access(recipe, user)

    result = like_dao.unlike_recipe(recipe_id, user.account_id)
        
    return CommonResponse(
        success=result, 
        message=""
    )


@app.put("/api/recipes/{recipe_id}/favourite")
def favourite_recipe(
        recipe_id: int,
        user: Annotated[User, Depends(session_auth.get_current_user)],
        fav_dao: Annotated[FavouriteDao, Depends(daos.get_favourite_dao)],
        recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]):

    recipe = recipe_dao.get_recipe_by_id(recipe_id)

    check_recipe_access(recipe, user)

    result = fav_dao.favourite_recipe(recipe_id, user.account_id)
        
    return CommonResponse(
        success=result, 
        message=""
    )


@app.delete("/api/recipes/{recipe_id}/favourite")
def unfavourite_recipe(
        recipe_id: int,
        user: Annotated[User, Depends(session_auth.get_current_user)],
        fav_dao: Annotated[FavouriteDao, Depends(daos.get_favourite_dao)],
        recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]):

    recipe = recipe_dao.get_recipe_by_id(recipe_id)

    check_recipe_access(recipe, user)

    result = fav_dao.unfavourite_recipe(recipe_id, user.account_id)
        
    return CommonResponse(
        success=result, 
        message=""
    )


@app.get("/api/recipes/{recipe_id}/comments")
def list_comments(recipe_id: int): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    # implementation yet to be done
    pass


@app.post("/api/recipes/{recipe_id}/comments")
def add_comment(
    recipe_id: int,
    comment: CommentRequest,
    user: Annotated[User, Depends(session_auth.get_current_user)],
    comment_dao: Annotated[CommentDao, Depends(daos.get_comment_dao)],
    recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
) -> CommonResponse:

    recipe = recipe_dao.get_recipe_by_id(recipe_id)

    check_recipe_access(recipe, user)

    result = comment_dao.add_comment(
        recipe_id,
        user.account_id,
        comment.comment_text
    )


    if not result:
        raise http_exceptions.COMMENT_ADD_EXCEPTION

    return CommonResponse(
        success=result,
        message=""
    )


@app.put("/api/comments/{comment_id}")
def edit_comment(
    user: Annotated[User, Depends(session_auth.get_current_user)],
    comment_id: int,
    comment: CommentRequest,
    comment_dao: Annotated[CommentDao, Depends(daos.get_comment_dao)],
    recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
) -> CommonResponse:

    #Extract user id
    user_id = user.account_id

    #retrieve comment details
    comm = comment_dao.get_comment(comment_id)

    #validate the comment exists
    if comm is None:
        raise http_exceptions.COMMENT_NOT_FOUND_EXCEPTION

    # Check for matching account
    if user_id != comm.account_id:
        raise http_exceptions.FORBIDDEN_EXCEPTION

    # Check recipe privacy
    recipe = recipe_dao.get_recipe_by_id(comm.recipe_id)
    check_recipe_access(recipe, user)

    #and edit
    result = comment_dao.edit_comment(comment_id, comment.comment_text)

    if not result:
        raise http_exceptions.COMMENT_UPDATE_EXCEPTION

    return CommonResponse(success=result, message="")
    


@app.delete("/api/comments/{comment_id}")
def delete_comment(
        user: Annotated[User, Depends(session_auth.get_current_user)],
        comment_id: int,
        comment_dao: Annotated[CommentDao, Depends(daos.get_comment_dao)],
        recipe_dao: Annotated[RecipeDao, Depends(daos.get_recipe_dao)]
    ) -> CommonResponse: 

    #Extract user id
    user_id = user.account_id

    comment = comment_dao.get_comment(comment_id)

    if comment is None:
        raise http_exceptions.COMMENT_NOT_FOUND_EXCEPTION

    # Check the privacy settings
    if user_id != comment.account_id:
        raise http_exceptions.FORBIDDEN_EXCEPTION

    # Check recipe privacy
    recipe = recipe_dao.get_recipe_by_id(comment.recipe_id)
    check_recipe_access(recipe, user)

    #and delete
    result = comment_dao.delete_comment(comment_id)

    if not result:
        raise http_exceptions.COMMENT_DELETE_EXCEPTION

    return CommonResponse(success=result, message="")

@app.get("/api/measurement-options")
def get_measurement_options(
    user: Annotated[User|None, Depends(session_auth.get_current_user_or_guest)],
    meas_unit_dao: Annotated[MeasurementUnitDao, Depends(daos.get_measurement_unit_dao)],
    unit_type: Annotated[Literal["metric", "imperial"] | None, Query()] = None
):
    print(user)
    # Use the requested display units, falling back to the user's preference.
    units = unit_type
    if units is None:
        units = user.units if user is not None else "metric"

    # Get the measurements for that unit type
    measurement_options = meas_unit_dao.get_measurement_options(units)

    # Return the result
    return measurement_options

@app.exception_handler(ResponseValidationError)
async def response_validation_exception_handler(
    request: Request,
    exc: ResponseValidationError
):
    logger.error(
        "Response validation failed for %s %s: %s",
        request.method,
        request.url.path,
        exc.errors()
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred."
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception(
        "Unhandled exception on %s %s",
        request.method,
        request.url.path
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred."
        }
    )

#health check to ensure callers can access the API
@app.get("/health")
async def health():
    return {"status": "ok"}

def main(argv=sys.argv[1:]): # pragma: no cover 
    # TODO Exclusion to be remove once implementation is done
    try:
        uvicorn.run("server:app", host="0.0.0.0", port=3001, reload=DEBUG)
    except KeyboardInterrupt:
        pass

if __name__ == "__main__": # pragma: no cover 
    main()