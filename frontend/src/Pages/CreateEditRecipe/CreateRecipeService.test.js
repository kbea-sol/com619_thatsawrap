import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createRecipe,
  updateIngredient,
  addIngredient,
  removeIngredient,
  updateStep,
  addStep,
  removeStep,
  handleSubmit,
} from './CreateEditRecipeService';
import { callApi } from '../../api/api';

vi.mock('../../api/api', () => ({
  callApi: vi.fn(),
}));

describe('CreateRecipeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });


  it('calls the API with the correct endpoint and POST method', async () => {
    callApi.mockResolvedValue(20);

    const recipe = {
      title: 'Cheesy Chicken Wraps',
      is_private: false,
      image: null,
      ingredients: [],
      steps: [],
    };

    await createRecipe(recipe);

    expect(callApi).toHaveBeenCalledOnce();

    const [endpoint, options] = callApi.mock.calls[0];

    expect(endpoint).toBe('/api/create-recipe');
    expect(options.method).toBe('POST');
    expect(options.body).toBeInstanceOf(FormData);
  });

  it('adds the recipe details to the FormData', async () => {
    callApi.mockResolvedValue(20);

    const recipe = {
      title: 'Cheesy Chicken Wraps',
      is_private: true,
      image: null,
      ingredients: [
        {
          ingredient_name: 'Chicken',
          quantity: '200',
          unit: 'g',
          sort_order: 1,
        },
      ],
      steps: [
        {
          step_number: 1,
          instruction: 'Cook the chicken',
        },
      ],
    };

    await createRecipe(recipe);

    const formData = callApi.mock.calls[0][1].body;

    expect(formData.get('title_in')).toBe('Cheesy Chicken Wraps');
    expect(formData.get('is_private_in')).toBe('true');
    expect(JSON.parse(formData.get('ingredients_in'))).toEqual(recipe.ingredients);
    expect(JSON.parse(formData.get('steps_in'))).toEqual(recipe.steps);
    expect(formData.get('image_in')).toBeNull();
  });

  it('adds an image to the FormData when one is provided', async () => {
    callApi.mockResolvedValue(20);

    const image = new File(['fake image'], 'recipe.jpg', {
      type: 'image/jpeg',
    });

    const recipe = {
      title: 'Cheesy Chicken Wraps',
      is_private: false,
      image,
      ingredients: [],
      steps: [],
    };

    await createRecipe(recipe);

    const formData = callApi.mock.calls[0][1].body;

    expect(formData.get('image_in')).toBe(image);
  });

  it('returns the response received from the API', async () => {
    callApi.mockResolvedValue(20);

    const recipe = {
      title: 'Cheesy Chicken Wraps',
      is_private: false,
      image: null,
      ingredients: [],
      steps: [],
    };

    const result = await createRecipe(recipe);

    expect(result).toBe(20);
  });

  it('propagates errors from the API', async () => {
    const error = new Error('Failed to create recipe');
    callApi.mockRejectedValue(error);

    const recipe = {
      title: 'Cheesy Chicken Wraps',
      is_private: false,
      image: null,
      ingredients: [],
      steps: [],
    };

    await expect(createRecipe(recipe)).rejects.toThrow(
      'Failed to create recipe'
    );
  });

  it('adds an ingredient', () => {
    const setIngredients = vi.fn();

    addIngredient(setIngredients);

    expect(setIngredients).toHaveBeenCalledOnce();

    const updatedIngredients = setIngredients.mock.calls[0][0]([
      { name: 'Chicken', quantity: '200', measurement: 'g' },
    ]);

    expect(updatedIngredients).toEqual([
      { name: 'Chicken', quantity: '200', measurement: 'g' },
      { name: '', quantity: '', measurement: '' },
    ]);
  });

  it('updates an ingredient field', () => {
    const ingredients = [
      { name: 'Chicken', quantity: '200', measurement: 'g' },
      { name: 'Cheese', quantity: '50', measurement: 'g' },
    ];

    const setIngredients = vi.fn();
    updateIngredient(0, 'quantity', '300', setIngredients);

    const updatedIngredients = setIngredients.mock.calls[0][0](ingredients);

    expect(updatedIngredients).toEqual([
      { name: 'Chicken', quantity: '300', measurement: 'g' },
      { name: 'Cheese', quantity: '50', measurement: 'g' },
    ]);
  });

  it('removes an ingredient', () => {
    const ingredients = [
      { name: 'Chicken', quantity: '200', measurement: 'g' },
      { name: 'Cheese', quantity: '50', measurement: 'g' },
    ];

    const setIngredients = vi.fn();
    removeIngredient(0, setIngredients);

    const updatedIngredients = setIngredients.mock.calls[0][0](ingredients);

    expect(updatedIngredients).toEqual([
      { name: 'Cheese', quantity: '50', measurement: 'g' },
    ]);
  });

  it('adds a method step', () => {
    const setSteps = vi.fn();

    addStep(setSteps);

    expect(setSteps).toHaveBeenCalledOnce();

    const updatedSteps = setSteps.mock.calls[0][0]([
      'Cook the chicken',
    ]);

    expect(updatedSteps).toEqual([
      'Cook the chicken',
      '',
    ]);
  });

  it('updates a method step', () => {
    const steps = [
      'Cook the chicken',
      'Add the cheese',
    ];

    const setSteps = vi.fn();
    updateStep(0, 'Fry the chicken', setSteps);

    const updatedSteps = setSteps.mock.calls[0][0](steps);

    expect(updatedSteps).toEqual([
      'Fry the chicken',
      'Add the cheese',
    ]);
  });

  it('removes a method step', () => {
    const steps = [
      'Cook the chicken',
      'Add the cheese',
    ];

    const setSteps = vi.fn();
    removeStep(0, setSteps);

    const updatedSteps = setSteps.mock.calls[0][0](steps);

    expect(updatedSteps).toEqual([
      'Add the cheese',
    ]);
  });

  it('shows an error when the title is empty', async () => {
    const event = { preventDefault: vi.fn() };
    const setError = vi.fn();
    const setSuccess = vi.fn();
    const setSubmitting = vi.fn();
    const navigate = vi.fn();

    await handleSubmit(
      event, 
      false,
      {
        setError,
        setSuccess,
        setSubmitting,
        title: '   ',
        privacy: 'private',
        image: null,
        ingredients: [{ name: 'Chicken', quantity: '200', measurement: 'g' }],
        steps: ['Cook the chicken'],
        navigate,
    }
  );

    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(setError).toHaveBeenCalledWith('Please enter a recipe title.');
    expect(setSubmitting).not.toHaveBeenCalled();
  });

  it('shows an error when there are no ingredients', async () => {
    const setError = vi.fn();

    await handleSubmit(
        { preventDefault: vi.fn() },
        false,
        {
        setError,
        setSuccess: vi.fn(),
        setSubmitting: vi.fn(),
        title: 'Chicken Wraps',
        privacy: 'private',
        image: null,
        ingredients: [],
        steps: ['Cook the chicken'],
        navigate: vi.fn(),
        }
    );

    expect(setError).toHaveBeenCalledWith(
      'Please add at least one ingredient.'
    );
  });

  it('shows an error when there are no method steps', async () => {
    const setError = vi.fn();

    await handleSubmit(
        { preventDefault: vi.fn() },
        false,
        {
        setError,
        setSuccess: vi.fn(),
        setSubmitting: vi.fn(),
        title: 'Chicken Wraps',
        privacy: 'private',
        image: null,
        ingredients: [{ name: 'Chicken', quantity: '200', measurement: 'g' }],
        steps: [],
        navigate: vi.fn(),
        }
    );

    expect(setError).toHaveBeenCalledWith(
      'Please add at least one method step.'
    );
  });

  it('creates a recipe and navigates to the new recipe', async () => {
    callApi.mockResolvedValue(20);

    const setError = vi.fn();
    const setSuccess = vi.fn();
    const setSubmitting = vi.fn();
    const navigate = vi.fn();

    await handleSubmit(
        { preventDefault: vi.fn() },
        false,
        {
        setError,
        setSuccess,
        setSubmitting,
        title: ' Chicken Wraps ',
        privacy: 'private',
        image: null,
        ingredients: [
            { name: ' Chicken ', quantity: '200', measurement: 'g' },
        ],
        steps: [' Cook the chicken '],
        navigate,
        }
    );

    expect(callApi).toHaveBeenCalledOnce();

    const formData = callApi.mock.calls[0][1].body;

    expect(formData.get('title_in')).toBe('Chicken Wraps');
    expect(formData.get('is_private_in')).toBe('true');

    expect(JSON.parse(formData.get('ingredients_in'))).toEqual([
      {
        ingredient_name: 'Chicken',
        quantity: '200',
        unit: 'g',
        sort_order: 1,
      },
    ]);

    expect(JSON.parse(formData.get('steps_in'))).toEqual([
      {
        step_number: 1,
        instruction: 'Cook the chicken',
      },
    ]);

    expect(setSuccess).toHaveBeenCalledWith(
      'Your recipe has been created.'
    );
    expect(navigate).toHaveBeenCalledWith('/recipes/20');
    expect(setSubmitting).toHaveBeenNthCalledWith(1, true);
    expect(setSubmitting).toHaveBeenLastCalledWith(false);
  });

  it('shows an error if recipe creation fails', async () => {
    callApi.mockRejectedValue(new Error('Failed to create recipe'));

    const setError = vi.fn();
    const setSubmitting = vi.fn();

    await handleSubmit(
        { preventDefault: vi.fn() },
        false,
        {
        setError,
        setSuccess: vi.fn(),
        setSubmitting,
        title: 'Chicken Wraps',
        privacy: 'private',
        image: null,
        ingredients: [{ name: 'Chicken', quantity: '200', measurement: 'g' }],
        steps: ['Cook the chicken'],
        navigate: vi.fn(),
        }
    );

    expect(setError).toHaveBeenCalledWith('Failed to create recipe');
    expect(setSubmitting).toHaveBeenNthCalledWith(1, true);
    expect(setSubmitting).toHaveBeenLastCalledWith(false);
  });
});
