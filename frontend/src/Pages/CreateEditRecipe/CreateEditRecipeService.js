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

  formData.append('title_in', recipe.title);
  formData.append('is_private_in', recipe.is_private);
  formData.append('ingredients_in', JSON.stringify(recipe.ingredients));
  formData.append('steps_in', JSON.stringify(recipe.steps));
  if (recipe.image) {
    formData.append('image_in', recipe.image);
  }

  return callApi('/api/create-recipe', {
    method: 'POST',
    body: formData,
  });
}

export async function editRecipe(recipe, recipe_id) {
  const formData = new FormData();

  formData.append('title_in', recipe.title);
  formData.append('is_private_in', recipe.is_private);
  formData.append('ingredients_in', JSON.stringify(recipe.ingredients));
  formData.append('steps_in', JSON.stringify(recipe.steps));
  if (recipe.image) {
    formData.append('image_in', recipe.image);
  }

  return callApi(`/api/recipes/${recipe_id}/edit`, {
    method: 'PUT',
    body: formData,
  });
}

// Update an ingredient field
export function updateIngredient(index, field, value, setIngredients) {
  setIngredients((currentIngredients) =>
    currentIngredients.map((ingredient, itemIndex) =>
      itemIndex === index
        ? { ...ingredient, [field]: value }
        : ingredient
    )
  );
}

// Add a new ingredient
export function addIngredient(setIngredients) {
  setIngredients((currentIngredients) => [
    ...currentIngredients,
    {
      name: '',
      quantity: '',
      measurement: '',
    },
  ]);
}

// Remove an ingredient
export function removeIngredient(index, setIngredients) {
  setIngredients((currentIngredients) =>
    currentIngredients.filter(
      (_, itemIndex) => itemIndex !== index
    )
  );
}

// Update a method step
export function updateStep(index, value, setSteps) {
  setSteps((currentSteps) =>
    currentSteps.map((step, itemIndex) =>
      itemIndex === index ? value : step
    )
  );
}

// Add a method step
export function addStep(setSteps) {
  setSteps((currentSteps) => [...currentSteps, '']);
}

// Remove a method step
export function removeStep(index, setSteps) {
  setSteps((currentSteps) =>
    currentSteps.filter((_, itemIndex) => itemIndex !== index)
  );
}

// Submit the recipe
export async function handleSubmit(event, isEditing, setError, setSuccess, setSubmitting, title, privacy, image, ingredients, steps, navigate, recipe_id) {
  event.preventDefault();

  setError('');
  setSuccess('');

  console.log("title: " + title)
  console.log("privacy: " + privacy)
  console.log("image: " + image)
  console.log("ingredients: " + ingredients)
  console.log("steps: " + steps)

const cleanedIngredients = ingredients
    .map((ingredient, index) => ({
      ingredient_name: ingredient.name.trim(),
      quantity: ingredient.quantity.toString().trim(),
      unit: ingredient.measurement,
      sort_order: index + 1
    }))
    .filter((ingredient) => ingredient.ingredient_name)
    
  const cleanedSteps = steps
  .map((step, index) => ({
    step_number: index + 1,
    instruction: step.trim(),
  }))
  .filter((step) => step.instruction);

  if (!title.trim()) {
    setError('Please enter a recipe title.');
    return;
  }

  if (cleanedIngredients.length === 0) {
    setError('Please add at least one ingredient.');
    return;
  }

  if (cleanedSteps.length === 0) {
    setError('Please add at least one method step.');
    return;
  }

  setSubmitting(true);

  try {
    let new_recipe_id = -1;
    if (isEditing) {
      new_recipe_id = await editRecipe(
        {
          title: title.trim(),
          is_private: privacy == "private",
          image,
          ingredients: cleanedIngredients,
          steps: cleanedSteps,
        },
        recipe_id
      );
    }
    else {
      new_recipe_id = await createRecipe({
        title: title.trim(),
        is_private: privacy == "private",
        image,
        ingredients: cleanedIngredients,
        steps: cleanedSteps,
      }
    );

    }

    setSuccess('Your recipe has been created.');

    navigate(`/recipes/${new_recipe_id}`)
    
  } catch (submitError) {
    setError(
      submitError.message ||
      'There was a problem creating your recipe.'
    );
  } finally {
    setSubmitting(false);
  }
}

export async function getMeasurementOptions() {
  const data = await callApi(`/api/measurement-options`);
  return data;
}