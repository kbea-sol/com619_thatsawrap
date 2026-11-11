import { callApi } from '../../api/api';

/**
 * Creates a recipe.
 *
 * Assumed backend contract:
 * POST /api/recipes
 * multipart/form-data fields:
 *   title, visibility, ingredients (JSON array), steps (JSON array), image (optional file)
 *
 * If your API uses different field names or a different endpoint, change them here.
 */
export async function createRecipe(recipe) {
  const formData = new FormData();

  formData.append('title', recipe.title);
  formData.append('visibility', recipe.visibility);
  formData.append('ingredients', JSON.stringify(recipe.ingredients));
  formData.append('steps', JSON.stringify(recipe.steps));

  if (recipe.image) {
    formData.append('image', recipe.image);
  }

  return callApi('/api/recipes', {
    method: 'POST',
    body: formData,
  });
}
