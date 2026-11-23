
import pytest

from src.dao.measurement_unit_dao import MeasurementUnitDao
from tests.fakes.fake_database import FakeDatabase


# GET MEASUREMENT ID

@pytest.mark.parametrize(
    "unit, measurement_id",
    [
        ("g", 1),
        ("ml", 2),
        ("oz", 3),
        ("cup", 4)
    ]
)
def test_get_measurement_id(unit, measurement_id):
    db = FakeDatabase()
    db.mock_fetchone((measurement_id,))

    dao = MeasurementUnitDao(db.get_connection())
    result = dao.get_measurement_id(unit)

    db.connection.execute.assert_called_once_with(
        """
                SELECT
                    measurement_id
                FROM measurement_unit
                WHERE metric_unit = %s
                    OR imperial_unit = %s;
                """,
        (unit, unit)
    )

    db._cursor.fetchone.assert_called_once_with()

    assert result == measurement_id


# GET CONVERSION TO METRIC

@pytest.mark.parametrize(
    "unit, conversion, expected",
    [
        ("oz", 0.035274, 1 / 0.035274),
        ("cup", 0.004167, 1 / 0.004167),
        ("lb", 0.002205, 1 / 0.002205)
    ]
)
def test_get_conversion_to_metric(unit, conversion, expected):
    db = FakeDatabase()
    db.mock_fetchone((conversion,))

    dao = MeasurementUnitDao(db.get_connection())
    result = dao.get_conversion_to_metric(unit)

    db.connection.execute.assert_called_once_with(
        """
                SELECT metric_to_imperial
                FROM measurement_unit
                WHERE imperial_unit = %s;
                """,
        (unit,)
    )

    db._cursor.fetchone.assert_called_once_with()

    assert result == pytest.approx(expected)


def test_get_conversion_to_metric_no_conversion():
    unit = "g"

    db = FakeDatabase()
    db.mock_fetchone(None)

    dao = MeasurementUnitDao(db.get_connection())
    result = dao.get_conversion_to_metric(unit)

    db.connection.execute.assert_called_once_with(
        """
                SELECT metric_to_imperial
                FROM measurement_unit
                WHERE imperial_unit = %s;
                """,
        (unit,)
    )

    db._cursor.fetchone.assert_called_once_with()

    assert result == 1
