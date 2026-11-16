from dataclasses import dataclass
from src.models.recipe import Recipe

@dataclass
class IngredientRequest:
    name: str
    quantity: int
    unit: str