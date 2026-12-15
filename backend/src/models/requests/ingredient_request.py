from dataclasses import dataclass

@dataclass
class IngredientRequest:
    ingredient_name: str
    quantity: float|None
    unit: str
    sort_order: int|None