import './RecipeDetails.css'
import { Pencil, Star, Heart } from 'lucide-react';

function RecipeDetails({ recipe }) {
    return (
        <div className="RecipeDetails">

            {/* Recipe title and buttons */}
            <div className="RecipeHeader">
                <h1>{recipe.title}</h1>
            </div>

            <div className="RecipeActions">
                <button>
                    edit
                </button>
                <button>
                    save
                </button>
                <button>
                    like ({recipe.nb_likes})
                </button>
            </div>

            {/* Ingredients */}
            <section className="Ingredients">
                <h2>Ingredients</h2>

                <ul>
                    {recipe.ingredients.map((ingredient) => (
                        <li key={ingredient.ingredient_id}>
                            <input type="checkbox" />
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