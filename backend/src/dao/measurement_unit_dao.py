from psycopg import Connection
from src.models.ingredient import Ingredient

class MeasurementUnitDao:
    def __init__(self, conn : Connection):
        self._conn = conn

    # Gets the measurement ID given either its metric or imperial unit
    def get_measurement_id(self, unit: str) -> int:

        try:
            # Query the database
            meas_id = self._conn.execute(
                """
                SELECT
                    measurement_id
                FROM measurement_unit
                WHERE metric_unit = %s
                    OR imperial_unit %s
                ORDER BY sort_order;
                """,
            (unit, unit),
            ).fetchone()[0]

            self._conn.commit()

            return meas_id

        except Exception:
            self._conn.rollback()
            raise