from dataclasses import dataclass
from src.models.recipe import Recipe

@dataclass
class RecipeResponse:
    recipe : Recipe
    is_liked_by_current_user: bool
    is_favourited_by_current_user: bool
    is_owned_by_current_user: bool