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

    # Gets the value required to convert the given unit into metric
    def get_conversion_to_metric(self, unit: str):

        try:
            # Query the database
            multiplier_reciprical = self._conn.execute(
                """
                SELECT metric_to_imperial
                FROM measurement_unit
                WHERE imperial_unit %s;
                """,
            (unit,),
            ).fetchone()

            self._conn.commit()

            if multiplier_reciprical:
                return 1/multiplier_reciprical[0]
            else:
                return 1
        
        except Exception:
            self._conn.rollback()
            raise
