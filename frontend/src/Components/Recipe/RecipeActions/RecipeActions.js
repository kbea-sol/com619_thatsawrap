import './RecipeActions.css'
import { useAuthContext } from '../../../api/auth/AuthContext'

function RecipeActions({ nb_likes, liked_by_user, favourited_by_user }) {
    const { user } = useAuthContext()

    return (
        <div className="RecipeActions">
            {user && (
                <button>Edit</button>
            )}

            <button>
                {favourited_by_user ? "Unfavourite" : "Favourite"}
            </button>

            <button>
                {liked_by_user ? "Unlike" : "Like"} ({nb_likes})
            </button>
        </div>
    )
}

export default RecipeActions;