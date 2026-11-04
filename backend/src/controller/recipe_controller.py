
from src.dao.recipe_dao import RecipeDao
from src.models.recipe import Recipe


class RecipeController:

    def __init__(self, db_if: RecipeDao):
        # Acts as an interface to the database
        self.db_if = db_if

    """
    Attempt to create a recipe.

    Takes a Recipe dataclass containing the recipe details,
    ingredients and steps.

    Returns the ID of the newly created recipe.
    """

    def create_recipe(self, recipe: Recipe) -> int:

        # Create the recipe using the DAO
        recipe_id = self.db_if.create_recipe(recipe)

        # Return the generated recipe ID
        return recipe_id
