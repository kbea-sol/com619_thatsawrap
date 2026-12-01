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

# User profile information
class UserProfile(BaseModel):
    user_id : int
    username : str

class UserProfileUpdate(BaseModel):
    username: str | None = None

class UserPreferences(BaseModel):
    user_id : int
    dark_mode : bool
    units : str

class UserPreferencesUpdate(BaseModel):
    dark_mode: bool | None = None
    units: str | None = None

# Password update information
class PasswordUpdate(BaseModel):
    #require auth when updating password
    current_password : str
    new_password : str