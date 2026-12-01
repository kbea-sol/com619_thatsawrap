from dataclasses import dataclass

@dataclass
class Ingredient:
    ingredient_id : int
    ingredient_name: str
    sort_order: int
    metric_unit : str
    imperial_unit : str
    metric_quantity: float
    imperial_quantity: float