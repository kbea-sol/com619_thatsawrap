import src.server as server

# Simple test to ensure the file exists - provides coverage for the scaffolding
def test_app_exists():
    assert server.app is not None