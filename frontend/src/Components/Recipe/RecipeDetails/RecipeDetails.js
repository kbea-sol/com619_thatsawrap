import './RecipeDetails.css';
import RecipeActions from '../RecipeActions/RecipeActions'

function RecipeDetails({ recipe_response }) {

  return (
    <div className="RecipeDetails">
      {/* Recipe title and buttons */}
      <div className="RecipeHeader">
        <h1>{recipe_response.recipe.title}</h1>
      </div>

      {/* The buttons used to like, save and edit the recipe */}
      <RecipeActions 
        nb_likes={recipe_response.recipe.nb_likes} 
        liked_by_user={recipe_response.is_liked_by_current_user}
        favourited_by_user={recipe_response.is_favourited_by_current_user}  
        owned_by_user={recipe_response.is_owned_by_current_user}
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
