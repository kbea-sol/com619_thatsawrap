from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from backend.src.dao.user_dao import UserDao

"""Initial stub for login operations. Subject to change"""
class LoginController:
    def __init__(self, db_if : UserDao):
        # Acts as an interface to the database
        self.db_if = db_if

    """Attempt to login as user"""
    def try_login(self, username : str, password : str) -> tuple[bool, str]:
        pass

    """Verify an entered password is valid"""
    def verify_password(self, entered_password : str, encrypted_password : str, salt : str) -> bool:
        pass

    """Attempt to perform registration"""
    def try_register(self, username : str, password : str) -> tuple[bool, str]:
        pass

    """Verify the integrity of the password"""
    def is_password_strong(self, password : str) -> tuple[bool, str]:
        pass

    """Go to login page"""
    def go_to_login(self):
        pass

    """Go to registration page"""
    def go_to_register(self):
        pass

    """Store user credentials in the database"""
    def store_user(self, username : str, pass_encrypted : str, salt : str):
        pass