import './RecipeActions.css'
import { likeRecipe } from './RecipeActionsService'

function RecipeActions({ nb_likes, liked_by_user, favourited_by_user, owned_by_user }) {

    return (
        <div className="RecipeActions">
            {owned_by_user && (
                <button>Edit</button>
            )}

            <button>
                {favourited_by_user ? "Unfavourite" : "Favourite"}
            </button>

            <button onClick={likeRecipe}>
                {liked_by_user ? "Unlike" : "Like"} ({nb_likes})
            </button>
        </div>
    )
}

export default RecipeActions;