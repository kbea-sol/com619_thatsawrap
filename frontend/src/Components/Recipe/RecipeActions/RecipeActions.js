import './RecipeActions.css'
import { favouriteRecipe, likeRecipe, unfavouriteRecipe, unlikeRecipe, deleteRecipe } from './RecipeActionsService'
import { useLocation, useNavigate } from 'react-router-dom';

function RecipeActions({ recipe_response, handleRecipeAction }) {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <div className="RecipeActions">
            {recipe_response.is_owned_by_current_user && (
                <>
                    <button onClick={() => {
                            navigate(`${location.pathname}/edit`)
                        }}>
                        Edit
                    </button>
                    <button onClick={async () => {
                            const deleted = await handleRecipeAction(deleteRecipe)
                            if (deleted) navigate("/")
                        }}>
                        Delete
                    </button>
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