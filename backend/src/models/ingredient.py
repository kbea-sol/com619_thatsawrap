from dataclasses import dataclass

@dataclass
class Ingredient:
    ingredient_id : int
    name: str
    measurement_id : int