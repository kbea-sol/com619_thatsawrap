from pydantic import BaseModel

# Dumb model
class User:
    id : int
    username : str
    password_hash : str

class UserPD(BaseModel):
    id : int
    username : str