from dataclasses import dataclass

@dataclass
class Ingredient:
    ingredient_id : int
    name: str
    quantity: int
    sort_order: int
    measurement_id : int