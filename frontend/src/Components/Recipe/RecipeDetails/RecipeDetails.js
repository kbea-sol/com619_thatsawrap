import './RecipeDetails.css';
import RecipeActions from '../RecipeActions/RecipeActions'

function RecipeDetails({ recipe_response, handleRecipeAction }) {

  return (
    <div className="RecipeDetails">
      {/* Recipe title and buttons */}
      <div className="RecipeHeader">
        <h1>{recipe_response.recipe.title}</h1>
      </div>

      {/* The buttons used to like, save and edit the recipe */}
      <RecipeActions 
        recipe_response={recipe_response}
        handleRecipeAction={handleRecipeAction}
      />

      {/* Ingredients */}
      <section className="Ingredients">
        <h2>Ingredients</h2>

        <ul>
          {recipe_response.recipe.ingredients.map((ingredient) => (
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
          {recipe_response.recipe.steps.map((step) => (
            <li key={step.step_number}>{step.instruction}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

export default RecipeDetails;
