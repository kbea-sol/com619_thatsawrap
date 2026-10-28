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

class UserPD(BaseModel):
    account_id : int
    username : str