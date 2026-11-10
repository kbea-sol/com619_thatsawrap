import pytest
from datetime import datetime, timezone

#test user info
@pytest.fixture
def user_dict():
    return {
        "account_id" : 1,
        "username" : "testuser",
        "password_hash" : "fake_test_hash",
        "pfp_blob" : b"fake-profile-picture-data",
        "created_at" : datetime(2026, 10, 26, 12, 0, 0, tzinfo=timezone.utc),
        "dark_mode" : False,
        "units" : "metric"
    }