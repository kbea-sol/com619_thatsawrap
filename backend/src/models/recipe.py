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
