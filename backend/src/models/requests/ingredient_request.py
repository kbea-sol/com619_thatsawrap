from dataclasses import dataclass

@dataclass
class IngredientRequest:
    ingredient_name: str
    quantity: int|None
    unit: str
    sort_order: int|None