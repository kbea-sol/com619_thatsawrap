import pytest
import src.main as main

def test_add():
    assert main.add(3, 5) == 8
    assert main.add(-1, 1) == 0

def test_subtract():
    assert main.subtract(10, 5) == 5
    assert main.subtract(0, 5) == -5

if __name__ == "__main__":
    pytest.main()