from pydantic import BaseModel
from dataclasses import dataclass
from datetime import datetime

# Dumb model
@dataclass
class User:
    account_id : int
    username : str
    password_hash : str
    pfp_blob : bytes | None
    created_at : datetime
    dark_mode : bool
    units : str

# Very simple return model
class UserPD(BaseModel):
    account_id : int
    username : str

# User profile information
class UserProfile(BaseModel):
    username : str
    dark_mode : bool
    units : str

class UserProfileUpdate(BaseModel):
    username: str | None = None
    password: str | None = None
    dark_mode: bool | None = None
    units: str | None = None

# Password update information
class PasswordUpdate(BaseModel):
    #require auth when updating password
    current_password : str
    new_password : str