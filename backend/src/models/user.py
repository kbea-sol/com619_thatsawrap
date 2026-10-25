from pydantic import BaseModel
from dataclasses import dataclass

# Dumb model
@dataclass
class User:
    id : int
    username : str
    hashed_password : str

class UserPD(BaseModel):
    id : int
    username : str