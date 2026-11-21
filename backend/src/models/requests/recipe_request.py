from dataclasses import dataclass
from src.models.requests.ingredient_request import IngredientRequest
from src.models.step import Step

@dataclass
class RecipeRequest:
    title : str
    image_blob : bytes | None
    is_private : bool
    ingredients : list[IngredientRequest]
    steps : list[Step]