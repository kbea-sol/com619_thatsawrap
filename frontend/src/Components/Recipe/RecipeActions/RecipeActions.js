import './RecipeActions.css'
import { favouriteRecipe, likeRecipe, unfavouriteRecipe, unlikeRecipe } from './RecipeActionsService'

function RecipeActions({ recipe_response, handleRecipeAction }) {

    return (
        <div className="RecipeActions">
            {recipe_response.is_owned_by_current_user && (
                <>
                    <button>Edit</button>
                    <button>Delete</button>
                </>
            )}

            <button onClick={() => handleRecipeAction(recipe_response.is_favourited_by_current_user ? unfavouriteRecipe : favouriteRecipe)}>
                {recipe_response.is_favourited_by_current_user ? "Unfavourite" : "Favourite"}
            </button>

            <button onClick={() => handleRecipeAction(recipe_response.is_liked_by_current_user ? unlikeRecipe : likeRecipe)}>
                {recipe_response.is_liked_by_current_user ? "Unlike" : "Like"} ({recipe_response.recipe.nb_likes})
            </button>
        </div>
    )
}

export default RecipeActions;