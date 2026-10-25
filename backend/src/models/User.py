from pydantic import BaseModel
from dataclasses import dataclass

# Dumb model
@dataclass
class User:
    id : int
    username : str
    password_hash : str

class UserPD(BaseModel):
    id : int
    username : str