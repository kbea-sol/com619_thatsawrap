import "./DisplayRecipe.css";
import RecipeDetails from "../../Components/Recipe/RecipeDetails/RecipeDetails";
import RecipeImage from "../../Components/Recipe/RecipeImage/RecipeImage";
import Comments from "../../Components/Recipe/Comments/Comments";

function DisplayRecipe({ recipe }) {
    return (
        <main className="RecipePage">
            <section className="RecipeContent">
                <RecipeImage
                    imageBlob={recipe.image_blob}
                    title={recipe.title}
                />
                <RecipeDetails recipe={recipe} />
            </section>

            <section className="Comments">
                <Comments comments={recipe.comments} />
            </section>
        </main>
    );
}

export default DisplayRecipe;