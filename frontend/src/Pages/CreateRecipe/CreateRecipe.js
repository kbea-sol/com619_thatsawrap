import './CreateRecipe.css';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addIngredient, addStep,  getMeasurementOptions, handleSubmit, removeIngredient, removeStep, updateIngredient, updateStep } from './CreateRecipeService';

function CreateRecipe() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [privacy, setPrivacy] = useState('private');
  const [image, setImage] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [steps, setSteps] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const [measurement_options, setMeasurement_options] = useState([]);
  
  useEffect(() => {
    getMeasurementOptions()
      .then((data) => setMeasurement_options(data))
      .catch((error) => console.error(error));
  }, []);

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

  return (
    <main className="CreateRecipePage">
      <form
        className="CreateRecipeContent"
        onSubmit={(event)=>handleSubmit(event, setError, setSuccess, setSubmitting, title, privacy, image, ingredients, steps, navigate)}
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
                        event.target.value,
                        setIngredients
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
                        event.target.value,
                        setIngredients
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
                        event.target.value,
                        setIngredients
                      )
                    }
                  >
                  <option value="">Measurement</option>
                    {measurement_options.map((unit) => (
                      <option
                        key={unit.measurement_id}
                        value={unit.unit}
                      >
                        {unit.unit}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="CreateRecipeRemoveButton"
                    onClick={() => removeIngredient(index, setIngredients)}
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
              onClick={()=>addIngredient(setIngredients)}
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
                      updateStep(index, event.target.value, setSteps)
                    }
                  />

                  <button
                    type="button"
                    className="CreateRecipeRemoveButton"
                    onClick={() => removeStep(index, setSteps)}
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
              onClick={()=>addStep(setSteps)}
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