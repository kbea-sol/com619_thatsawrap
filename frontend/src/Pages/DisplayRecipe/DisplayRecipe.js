import './DisplayRecipe.css';
import RecipeDetails from '../../Components/Recipe/RecipeDetails/RecipeDetails';
import RecipeImage from '../../Components/Recipe/RecipeImage/RecipeImage';
import CommentsSection from '../../Components/Recipe/CommentsSection/CommentsSection';
import { getRecipe } from './DisplayRecipeService';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function DisplayRecipe() {
  const { recipe_id } = useParams();
  const [recipe_response, setRecipe] = useState(null);

  useEffect(() => {
    getRecipe(recipe_id)
      .then((data) => setRecipe(data))
      .catch((error) => console.error(error));
  }, [recipe_id]);

  if (recipe_response == null) {
    return <p>Loading recipe...</p>;
  }

  return (
    <main className="RecipePage">
      <section className="RecipeContent">
        <RecipeImage imageBlob={recipe_response.recipe.image_blob} title={recipe_response.recipe.title} />
        <RecipeDetails recipe_response={recipe_response} />
      </section>

      <section className="CommentsSection">
        <CommentsSection comments={recipe_response.recipe.comments} />
      </section>
    </main>
  );
}

export default DisplayRecipe;
