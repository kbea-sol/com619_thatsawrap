from src.dao.measurement_unit_dao import MeasurementUnitDao
from src.models.responses.measurement_unit_response import MeasurementUnitResponse
from tests.fakes.fake_database import FakeDatabase

def test_get_measurement_id():
    expected_meas_id = 3
    dummy_unit="g"

    # Setup mocks
    fake_db = FakeDatabase()
    fake_db.mock_fetchone((expected_meas_id,))

    # Execute method under test
    dao = MeasurementUnitDao(fake_db.get_connection())
    meas_id = dao.get_measurement_id(dummy_unit)

    # Assert behaviour is as expected
    fake_db.connection.execute.assert_called_once_with(
                """
                SELECT
                    measurement_id
                FROM measurement_unit
                WHERE metric_unit = %s
                    OR imperial_unit = %s;
                """,
        (dummy_unit, dummy_unit)
    )
    assert meas_id == expected_meas_id

def test_get_conversion_to_metric_from_imperial():
    expected_metric_to_imperial = 3
    dummy_unit="g"

    # Setup mocks
    fake_db = FakeDatabase()
    fake_db.mock_fetchone((expected_metric_to_imperial,))

    # Execute the method under test
    dao = MeasurementUnitDao(fake_db.get_connection())
    imperial_to_metric = dao.get_conversion_to_metric(dummy_unit)

    # Assert behaviour is as expected
    fake_db.connection.execute.assert_called_once_with(
                """
                SELECT metric_to_imperial
                FROM measurement_unit
                WHERE imperial_unit = %s;
                """,
        (dummy_unit,),
    )
    assert imperial_to_metric == 1/expected_metric_to_imperial

def test_get_conversion_to_metric_from_metric():
    expected_metric_to_metric = 1
    dummy_unit="g"

    # Setup mocks
    fake_db = FakeDatabase()
    fake_db.mock_fetchone(None)

    # Execute the method under test
    dao = MeasurementUnitDao(fake_db.get_connection())
    metric_to_metric = dao.get_conversion_to_metric(dummy_unit)

    # Assert behaviour is as expected
    fake_db.connection.execute.assert_called_once_with(
                """
                SELECT metric_to_imperial
                FROM measurement_unit
                WHERE imperial_unit = %s;
                """,
        (dummy_unit,),
    )
    assert metric_to_metric == expected_metric_to_metric

def test_get_measurement_options():
    expected_measurement_options = [
        MeasurementUnitResponse(1, "g"),
        MeasurementUnitResponse(2, "ml"),
        MeasurementUnitResponse(3, " ")
    ]
    unit_type="metric"

    # Setup mocks
    fake_db = FakeDatabase()
    fake_db.mock_fetchall([
        (1, "g"),
        (2, "ml"),
        (3, " ")
    ])

    # Execute the method under test
    dao = MeasurementUnitDao(fake_db.get_connection())
    meas_options = dao.get_measurement_options(unit_type)

    # Assert behaviour is as expected
    fake_db.connection.execute.assert_called_once_with(
                f"""
                SELECT measurement_id, {unit_type}_unit
                FROM measurement_unit
                """,
    )
    assert meas_options == expected_measurement_options