from dataclasses import dataclass
from src.models.comment import Comment
from src.models.ingredient import Ingredient
from src.models.step import Step

@dataclass
class Recipe:
    recipe_id : int
    created_by_account : int
    title : str
    image_blob : bytes | None
    is_private : bool
    comments : list[Comment]
    ingredients : list[Ingredient]
    steps : list[Step]
    nb_likes : int
