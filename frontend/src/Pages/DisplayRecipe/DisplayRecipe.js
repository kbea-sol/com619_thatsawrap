import './DisplayRecipe.css';
import RecipeDetails from '../../Components/Recipe/RecipeDetails/RecipeDetails';
import RecipeImage from '../../Components/Recipe/RecipeImage/RecipeImage';
import CommentsSection from '../../Components/Recipe/CommentsSection/CommentsSection';
import { deleteRecipe } from '../../Components/Recipe/RecipeActions/RecipeActionsService';
import { getRecipe } from './DisplayRecipeService';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../api/auth/AuthContext';
import { usePreferencesContext } from '../../api/pref/PreferenceContext';

function DisplayRecipe() {
  const { recipe_id } = useParams();
  const [recipe_response, setRecipe_response] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { metricUnits } = usePreferencesContext();
  const [error, setError] = useState(null);
  const [errorAction, setErrorAction] = useState(null);

  useEffect(() => {
    setError(null);
    setErrorAction(null);
    setRecipe_response(null);

    getRecipe(recipe_id)
      .then((data) => setRecipe_response(data))
      .catch((error) => {
        console.error(error);
        setError(error.message);
      });
  }, [recipe_id]);

  async function handleRecipeAction(
    actionFunction,
    id = recipe_response.recipe.recipe_id,
    ...args
  ) {
    console.log(user);

    if (!user) {
      navigate('/login');
      return false;
    }

    try {
      setError(null);
      setErrorAction(null);

      await actionFunction(id, ...args);

      if (actionFunction === deleteRecipe) {
        return true;
      }

      const updatedRecipe = await getRecipe(recipe_id);

      setRecipe_response(updatedRecipe);
      return true;
    } catch (error) {
      console.error('Failed to update recipe:', error);

      setError(error.message || 'An unexpected error occurred.');
      setErrorAction(actionFunction.name);

      return false;
    }
  }

  if (recipe_response == null) {
    if (error) {
      return <p className="auth-error">{error}</p>;
    }
    return <p>Loading recipe...</p>;
  }

  return (
    <main className="RecipePage">
      {error && (
        <p className="auth-error" role="alert">
          {errorAction === 'editComment' && 'Unable to edit comment: '}
          {errorAction === 'deleteComment' && 'Unable to delete comment: '}
          {errorAction === 'addComment' && 'Unable to post comment: '}
          {error}
        </p>
      )}
      <section className="RecipeContent">
        <RecipeImage
          imageBlob={recipe_response.recipe.image_blob}
          title={recipe_response.recipe.title}
        />
        <RecipeDetails
          recipe_response={recipe_response}
          handleRecipeAction={handleRecipeAction}
          unit_type={metricUnits ? 'metric' : 'imperial'}
        />
      </section>

      <section className="CommentsSection">
        <CommentsSection
          user={user}
          comments={recipe_response.recipe.comments}
          handleRecipeAction={handleRecipeAction}
        />
      </section>
    </main>
  );
}

export default DisplayRecipe;
