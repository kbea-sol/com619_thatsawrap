from src.auth.password_auth import PasswordAuth
from pytest import MonkeyPatch

#Make the dummy hash determinable
def setup_config(monkeypatch : MonkeyPatch):
    class FakeConfig:
        login_dummy_hash = "test-dummy-password"

    monkeypatch.setattr(
        "src.auth.password_auth.config",
        FakeConfig
    )

#assert that the happy path is successful
def test_hash_password(monkeypatch : MonkeyPatch):
    setup_config(monkeypatch)

    password = "myPassword"

    auth = PasswordAuth()

    hashed_password = auth.hash_password(password)
    assert(auth.verify_password(password, hashed_password))

#assert that we are using the dummied hash 
def test_unknown_user(monkeypatch : MonkeyPatch):
    setup_config(monkeypatch)

    password = "myPassword"

    used_hash = []

    auth = PasswordAuth()

    def fake_call(password, dummy):
        used_hash.append(dummy)

    monkeypatch.setattr(auth, "verify_password", fake_call)

    auth.verify_unknown_user(password)
    assert used_hash == [auth.dummy_hash]

    