<<<<<<< HEAD
from dataclasses import dataclass, field

@dataclass
class RecipeIngredient:
    name: str
    quantity: int
    sort_order: int = 0
    ingredient_id: int | None = None

@dataclass
class RecipeStep:
    # does this need a recipe id?
    step_number: int
    instruction: str

@dataclass
class Recipe:
    created_by_account: int
    title: str
    recipe_id: int | None = None
    image: bytes | None = None
    is_private: bool = False
    ingredients: list[RecipeIngredient] = field(default_factory=list)
    steps: list[RecipeStep] = field(default_factory=list)
=======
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
>>>>>>> 83495787d2d26b76b9e1ef85fb8ac6d559bfc5e6
