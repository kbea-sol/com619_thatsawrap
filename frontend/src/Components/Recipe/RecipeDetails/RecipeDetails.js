<<<<<<< HEAD
import './RecipeDetails'
=======
import './RecipeDetails.css'
>>>>>>> 93ddf9a77e87d2123621c70c53c1c8401a7cfdd2

function RecipeDetails({ recipe }) {
    return (
        <div className="RecipeDetails">

            {/* Recipe title and buttons */}
            <div className="RecipeHeader">
                <h1>{recipe.title}</h1>
<<<<<<< HEAD

                <div className="RecipeActions">
                    <button>Edit</button>
                    <button>Save</button>
                    <button>Like ({recipe.nb_likes})</button>
                </div>
=======
            </div>

            <div className="RecipeActions">
                <button>Edit</button>
                <button>Save</button>
                <button>Like ({recipe.nb_likes})</button>
>>>>>>> 93ddf9a77e87d2123621c70c53c1c8401a7cfdd2
            </div>

            {/* Ingredients */}
            <section className="Ingredients">
                <h2>Ingredients</h2>

                <ul>
                    {recipe.ingredients.map((ingredient) => (
                        <li key={ingredient.ingredient_id}>
<<<<<<< HEAD
=======
                            <input type="checkbox" />
>>>>>>> 93ddf9a77e87d2123621c70c53c1c8401a7cfdd2
                            {ingredient.name}
                        </li>
                    ))}
                </ul>
            </section>

            {/* Method */}
            <section className="Method">
                <h2>Method</h2>

                <ol>
                    {recipe.steps.map((step) => (
                        <li key={step.step_number}>
                            {step.instruction}
                        </li>
                    ))}
                </ol>
            </section>

        </div>
    );
}

export default RecipeDetails;