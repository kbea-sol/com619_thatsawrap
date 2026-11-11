
import './CreateRecipe.css';
import { useEffect, useRef, useState } from 'react';
import { createRecipe } from './CreateRecipeService';

function CreateRecipe() {
  const [title, setTitle] = useState('');
  const [privacy, setPrivacy] = useState('private');
  const [image, setImage] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [steps, setSteps] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const imageInputRef = useRef(null);

  // Create a preview of the selected image
  useEffect(() => {
    if (!image) {
      setImagePreview('');
      return undefined;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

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

  return (
    <main className="CreateRecipePage">
      <form
        className="CreateRecipeContent"
        onSubmit={handleSubmit}
      >
        {/* Recipe image */}
        <section className="CreateRecipeImageSection">
          <div className="CreateRecipeImagePanel">
            <div className="CreateRecipeImagePreview">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Recipe preview"
                />
              ) : (
                <button
                  type="button"
                  className="CreateRecipeUploadButton"
                  onClick={() => imageInputRef.current?.click()}
                >
                  Upload image
                </button>
              )}
            </div>
          </div>

          {imagePreview && (
            <button
              type="button"
              className="CreateRecipeUploadButton"
              onClick={() => imageInputRef.current?.click()}
            >
              Change image
            </button>
          )}

          <input
            ref={imageInputRef}
            className="CreateRecipeFileInput"
            type="file"
            accept="image/*"
            aria-label="Upload recipe image"
            onChange={(event) =>
              setImage(event.target.files?.[0] || null)
            }
          />
        </section>

        {/* Recipe details */}
        <section className="CreateRecipeFields">

          {/* Title */}
          <label
            className="CreateRecipeTitleLabel"
            htmlFor="recipe-title"
          >
            <span className="visually-hidden">
              Recipe title
            </span>

            <input
              id="recipe-title"
              className="CreateRecipeTitle"
              type="text"
              placeholder="Title..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
            />
          </label>

          {/* Privacy */}
          <label
            className="CreateRecipePrivacy"
            htmlFor="recipe-privacy"
          >
            <span className="visually-hidden">
              Recipe privacy
            </span>

            <select
              id="recipe-privacy"
              value={privacy}
              onChange={(event) => setPrivacy(event.target.value)}
            >
              <option value="private">Private</option>
              <option value="public">Public</option>
            </select>
          </label>

          {/* Ingredients */}
          <section className="CreateRecipeSection">
            <h2>Ingredients</h2>

            <div className="CreateRecipeDynamicList">
              {ingredients.map((ingredient, index) => (
                <div
                  className="CreateRecipeIngredientRow"
                  key={`ingredient-${index}`}
                >
                  <input
                    type="text"
                    placeholder={`Ingredient ${index + 1}`}
                    aria-label={`Ingredient ${index + 1}`}
                    value={ingredient.name}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        'name',
                        event.target.value
                      )
                    }
                  />

                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Quantity"
                    aria-label={`Quantity for ingredient ${index + 1}`}
                    value={ingredient.quantity}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        'quantity',
                        event.target.value
                      )
                    }
                  />

                  <select
                    aria-label={`Measurement for ingredient ${index + 1}`}
                    value={ingredient.measurement}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        'measurement',
                        event.target.value
                      )
                    }
                  >
                    <option value="">Measurement</option>
                    <option value="gram">Gram</option>
                    <option value="ml">ml</option>
                    <option value="oz">oz</option>
                    <option value="fluid oz">Fluid oz</option>
                  </select>

                  <button
                    type="button"
                    className="CreateRecipeRemoveButton"
                    onClick={() => removeIngredient(index)}
                    aria-label={`Remove ingredient ${index + 1}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="CreateRecipeAddButton"
              onClick={addIngredient}
            >
              + Add ingredient
            </button>
          </section>

          {/* Method */}
          <section className="CreateRecipeSection">
            <h2>Method</h2>

            <div className="CreateRecipeDynamicList">
              {steps.map((step, index) => (
                <div
                  className="CreateRecipeListRow"
                  key={`step-${index}`}
                >
                  <textarea
                    placeholder={`Step ${index + 1}`}
                    aria-label={`Method step ${index + 1}`}
                    rows={2}
                    value={step}
                    onChange={(event) =>
                      updateStep(index, event.target.value)
                    }
                  />

                  <button
                    type="button"
                    className="CreateRecipeRemoveButton"
                    onClick={() => removeStep(index)}
                    aria-label={`Remove method step ${index + 1}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="CreateRecipeAddButton"
              onClick={addStep}
            >
              + Add step
            </button>
          </section>

          {/* Feedback messages */}
          {error && (
            <p
              className="CreateRecipeMessage CreateRecipeError"
              role="alert"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              className="CreateRecipeMessage CreateRecipeSuccess"
              role="status"
            >
              {success}
            </p>
          )}

          {/* Submit button */}
          <button
            className="CreateRecipeSubmitButton"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Creating recipe...' : 'Create recipe'}
          </button>

        </section>
      </form>
    </main>
  );
}

export default CreateRecipe;
