from psycopg import Connection
from src.models.responses.measurement_unit_response import MeasurementUnitResponse

class MeasurementUnitDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    # Gets the measurement ID given either its metric or imperial unit
    def get_measurement_id(self, unit: str) -> int:

        with self._conn.transaction():
            # Query the database
            meas_id = self._conn.execute(
                """
                SELECT
                    measurement_id
                FROM measurement_unit
                WHERE metric_unit = %s
                    OR imperial_unit = %s;
                """,
            (unit, unit),
            ).fetchone()[0]

            print(f"Meas_id: {meas_id}")

            return meas_id

    # Gets the value required to convert the given unit into metric
    def get_conversion_to_metric(self, unit: str):

        with self._conn.transaction():
            # Query the database
            multiplier_reciprical = self._conn.execute(
                """
                SELECT metric_to_imperial
                FROM measurement_unit
                WHERE imperial_unit = %s;
                """,
            (unit,),
            ).fetchone()

            if multiplier_reciprical:
                return 1/multiplier_reciprical[0]
            else:
                return 1

    def get_measurement_options(self, unit_type: str) -> list[MeasurementUnitResponse]:

        print(f"unit_type in: {unit_type}")

        with self._conn.transaction():
            # Query the database
            unit_rows = self._conn.execute(
                f"""
                SELECT measurement_id, {unit_type}_unit
                FROM measurement_unit
                """,
            ).fetchall()

        units = [MeasurementUnitResponse(*row) for row in unit_rows]
        return units