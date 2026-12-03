from fastapi import HTTPException, status

# Appropriate HTTP exceptions should be raised when something fails in the backend
# See: https://fastapi.tiangolo.com/tutorial/handling-errors/#raise-an-httpexception-in-your-code

# This is a really lazy implementation of a central location for defining exceptions. Could definitely be improved.

# Login exceptions

CREDENTIALS_EXCEPTION = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Could not validate credentials",
    headers={"WWW-Authenticate" : "Bearer"}
)

USER_DETAILS_EXCEPTION = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Incorrect username or password",
    headers={"WWW-Authenticate" : "Bearer"}
)

#Registration

USERNAME_EXISTS_EXCEPTION = HTTPException(
    status_code=status.HTTP_409_CONFLICT,
    detail="Username already exists"
)

#general access (not logged in as user, etc.)

FORBIDDEN_EXCEPTION = HTTPException(
    status_code=status.HTTP_403_FORBIDDEN,
    detail="Insufficient permissions to access content"
)

USER_NOT_FOUND_EXCEPTION = HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="User not found"
)

INVALID_PASSWORD_EXCEPTION = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Current password is incorrect"
)

USER_UPDATE_FAILED_EXCEPTION = HTTPException(
    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    detail="Failed to update user"
)

USER_PFP_NOT_FOUND_EXCEPTION = HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Could not retrieve user profile picture"
)

INVALID_IMAGE_EXCEPTION = HTTPException(
    status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
    detail="Provided image could not be processed. May be larger than 5mb, or not of JPEG format."
)

# Recipes
RECIPE_NOT_FOUND_EXCEPTION = HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Recipe Not Found"
)

INVALID_RECIPE_DETAILS = HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Invalid Recipe Details"
)

# Comments

COMMENT_ADD_EXCEPTION = HTTPException(
    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    detail="Unable to post comment"
)

COMMENT_UPDATE_EXCEPTION = HTTPException(
    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    detail="Unable to edit comment"
)

COMMENT_DELETE_EXCEPTION = HTTPException(
    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    detail="Unable to delete comment"
)

COMMENT_NOT_FOUND_EXCEPTION = HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Could not retrieve comment"
)
