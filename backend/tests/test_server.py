from fastapi.testclient import TestClient

import src.server as server
from tests.fakes.fake_database import FakeDatabase
from src.dao.user_dao import UserDao
import src.auth.session as session
import src.dao.daos as daos
from http import HTTPStatus

# Simple test to ensure the file exists - provides coverage for the scaffolding
def test_app_exists():
    assert server.app is not None

def test_get_me():
    #initialise user details
    user_id = 1
    username = "Simon"
    pass_hash = "fake_password_hash"

    #setup a mocked return value from the database
    db = FakeDatabase()
    db.mock_fetchone((user_id, username, pass_hash))
    conn = db.get_connection()

    #and create a dao using its mock connection
    dao = UserDao(conn)

    #replace app dependencies with fakes (lambda returns the right-side value)
    server.app.dependency_overrides[daos.get_user_dao] = lambda: dao
    server.app.dependency_overrides[session.get_current_user_id] = lambda: user_id

    #simulate a GET response with the overridden dependencies in place
    try:
        client = TestClient(server.app)
        response = client.get("/api/users/me")

        print(response.json())        

        #ensure successful response
        assert response.status_code == HTTPStatus.OK
        #serialises the returned object automatically
        #response uses UserPD model, so the password hash will not be included
        assert response.json() == {
            "id" : user_id,
            "username" : username
        }

    finally:
        server.app.dependency_overrides.clear()