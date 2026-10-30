from pwdlib import PasswordHash
from src.config import config

"""Implements the hashing component of authentication"""
class PasswordAuth:
    def __init__(self):
        #use recommended hash (argon2 currently)
        self.password_hash = PasswordHash.recommended()
        #avoid threat actor from measuring time for failure
        self.dummy_hash = self.password_hash.hash(config.login_dummy_hash)

    """Return a password hash based on the used algorithm"""
    def hash_password(self, password : str) -> str:
        return self.password_hash.hash(password)

    """Verify whether a password authenticates against its hashed version"""
    def verify_password(self, raw_password : str, hashed_password : str) -> bool:
        return self.password_hash.verify(raw_password, hashed_password)

    """Call this when we don't find a valid user to make return time consistent"""
    def verify_unknown_user(self, password : str) -> None:
        self.verify_password(password, self.dummy_hash)