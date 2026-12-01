import pytest
from datetime import datetime, timezone
from io import BytesIO
from PIL import Image
import pytest


@pytest.fixture
def valid_jpeg():
    image = Image.new("RGB", (10, 10), color="red")

    buffer = BytesIO()
    image.save(buffer, format="JPEG")

    return buffer.getvalue()

#test user info
@pytest.fixture
def user_dict(valid_jpeg):
    return {
        "account_id" : 1,
        "username" : "testuser",
        "password_hash" : "fake_test_hash",
        "pfp_blob" : valid_jpeg,
        "created_at" : datetime(2026, 10, 26, 12, 0, 0, tzinfo=timezone.utc),
        "dark_mode" : False,
        "units" : "metric"
    }