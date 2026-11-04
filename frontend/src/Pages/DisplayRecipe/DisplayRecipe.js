import "./DisplayRecipe.css";
import RecipeDetails from "../../Components/Recipe/RecipeDetails/RecipeDetails";
import RecipeImage from "../../Components/Recipe/RecipeImage/RecipeImage";
import CommentsSection from "../../Components/Recipe/CommentsSection/CommentsSection";
import Comments from "../../Components/Recipe/Comments/Comments";
import { getRecipe } from "./DisplayRecipeService";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useState } from "react";

function DisplayRecipe() {

    const { recipe_id } = useParams()
    const [recipe, setRecipe] = useState(null)

    useEffect(() => {
        getRecipe(recipe_id)
        .then(data => setRecipe(data))
        .catch(error => console.error(error))
    }, [recipe_id]);

    if (recipe == null) {
        return <p>Loading recipe...</p>
    }

    return (
        <main className="RecipePage">
            <section className="RecipeContent">
                <RecipeImage
                    imageBlob={recipe.image_blob}
                    title={recipe.title}
                />
                <RecipeDetails recipe={recipe} />
            </section>

            <section className="CommentsSection">
                <CommentsSection comments={recipe.comments} />
            </section>
        </main>
    );
}

export default DisplayRecipe;