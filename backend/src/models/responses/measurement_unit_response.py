from dataclasses import dataclass

@dataclass
class MeasurementUnitResponse:
    measurement_id: int
    unit: str