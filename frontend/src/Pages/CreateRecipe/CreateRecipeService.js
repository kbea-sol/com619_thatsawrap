import { callApi } from '../../api/api';

// Update an ingredient field
function updateIngredient(index, field, value) {
  setIngredients((currentIngredients) =>
    currentIngredients.map((ingredient, itemIndex) =>
      itemIndex === index
        ? { ...ingredient, [field]: value }
        : ingredient
    )
  );
}

// Add a new ingredient
function addIngredient() {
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
function removeIngredient(index) {
  setIngredients((currentIngredients) =>
    currentIngredients.filter(
      (_, itemIndex) => itemIndex !== index
    )
  );
}

// Update a method step
function updateStep(index, value) {
  setSteps((currentSteps) =>
    currentSteps.map((step, itemIndex) =>
      itemIndex === index ? value : step
    )
  );
}

// Add a method step
function addStep() {
  setSteps((currentSteps) => [...currentSteps, '']);
}

// Remove a method step
function removeStep(index) {
  setSteps((currentSteps) =>
    currentSteps.filter((_, itemIndex) => itemIndex !== index)
  );
}

// Submit the recipe
async function handleSubmit(event) {
  event.preventDefault();

  setError('');
  setSuccess('');

  const cleanedIngredients = ingredients
    .map((ingredient) => ({
      name: ingredient.name.trim(),
      quantity: ingredient.quantity.trim(),
      measurement: ingredient.measurement,
    }))
    .filter((ingredient) => ingredient.name);

  const cleanedSteps = steps
    .map((step) => step.trim())
    .filter(Boolean);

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
    await createRecipe({
      title: title.trim(),
      privacy,
      image,
      ingredients: cleanedIngredients,
      steps: cleanedSteps,
    });

    setSuccess('Your recipe has been created.');

    setTitle('');
    setPrivacy('private');
    setImage(null);
    setIngredients([]);
    setSteps([]);

    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  } catch (submitError) {
    setError(
      submitError.message ||
      'There was a problem creating your recipe.'
    );
  } finally {
    setSubmitting(false);
  }
}