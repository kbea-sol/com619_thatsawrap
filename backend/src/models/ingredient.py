from dataclasses import dataclass

@dataclass
class Ingredient:
    ingredient_id : int
    ingredient_name: str
    quantity: int
    sort_order: int
    measurement_id : int