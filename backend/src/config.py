import os
from dotenv import load_dotenv, dotenv_values

class Config:
    _instance = None

    jwt_secret_key : str
    login_dummy_hash : str

    #singleton
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialised = False
        return cls._instance

    def __init__(self):
        if self._initialised:
            return

        if not self._initialised:
            load_dotenv()
            self.jwt_secret_key : str = self._load("LOGIN_SECRET_KEY")
            self.login_dummy_hash : str = self._load("LOGIN_DUMMY_HASH")

            self._initialised = True

    @staticmethod
    def _load(name : str) -> str:
        value = os.getenv(name)
        if not value or value == "REPLACE_ME":
            raise EnvironmentError("Missing required config values")
        return value

config = Config()

