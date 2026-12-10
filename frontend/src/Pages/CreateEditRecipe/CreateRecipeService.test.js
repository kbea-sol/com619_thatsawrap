import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createRecipe,
  editRecipe,
  getMeasurementOptions,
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

beforeEach(() => {
  vi.clearAllMocks();
});

describe('CreateRecipeService', () => {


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

it('calls the API with the correct endpoint and PUT method when editing', async () => {
  callApi.mockResolvedValue(20);

  const recipe = {
    title: 'Chicken Wraps',
    is_private: false,
    image: null,
    ingredients: [],
    steps: [],
  };

  await editRecipe(recipe, 20);

  expect(callApi).toHaveBeenCalledOnce();

  const [endpoint, options] = callApi.mock.calls[0];

  expect(endpoint).toBe('/api/recipes/20/edit');
  expect(options.method).toBe('PUT');
  expect(options.body).toBeInstanceOf(FormData);
});

it('adds an image to the FormData when editing with an image', async () => {
  const image = new File(['fake image'], 'recipe.jpg', {
    type: 'image/jpeg',
  });

  const recipe = {
    title: 'Chicken Wraps',
    is_private: false,
    image,
    ingredients: [],
    steps: [],
  };

  await editRecipe(recipe, 20);

  const formData = callApi.mock.calls[0][1].body;

  expect(formData.get('image_in')).toBe(image);
});

it('propagates errors when editing a recipe fails', async () => {
  callApi.mockRejectedValue(new Error('Failed to edit recipe'));

  await expect(
    editRecipe({
      title: 'Chicken Wraps',
      is_private: false,
      image: null,
      ingredients: [],
      steps: [],
    }, 20)
  ).rejects.toThrow('Failed to edit recipe');
});

it('gets the available measurement options from the API', async () => {
  const options = [
    { measurement_id: 1, metric_unit: 'g' },
    { measurement_id: 2, metric_unit: 'ml' },
  ];

  callApi.mockResolvedValue(options);

  const result = await getMeasurementOptions('imperial');

  expect(callApi).toHaveBeenCalledWith('/api/measurement-options?unit_type=imperial');
  expect(result).toEqual(options);
});

it('propagates errors when getting measurement options fails', async () => {
  callApi.mockRejectedValue(new Error('Failed to get measurements'));

  await expect(getMeasurementOptions()).rejects.toThrow(
    'Failed to get measurements'
  );
});

it('updates an ingredient at a different index', () => {
  const ingredients = [
    { name: 'Chicken', quantity: '200', measurement: 'g' },
    { name: 'Cheese', quantity: '50', measurement: 'g' },
  ];

  const setIngredients = vi.fn();

  updateIngredient(1, 'name', 'Mozzarella', setIngredients);

  const result = setIngredients.mock.calls[0][0](ingredients);

  expect(result[0]).toEqual(ingredients[0]);
  expect(result[1].name).toBe('Mozzarella');
});

it('removes an ingredient at a different index', () => {
  const ingredients = [
    { name: 'Chicken', quantity: '200', measurement: 'g' },
    { name: 'Cheese', quantity: '50', measurement: 'g' },
  ];

  const setIngredients = vi.fn();

  removeIngredient(1, setIngredients);

  const result = setIngredients.mock.calls[0][0](ingredients);

  expect(result).toEqual([ingredients[0]]);
});

it('ignores blank ingredients and method steps when submitting', async () => {
  callApi.mockResolvedValue(20);

  const navigate = vi.fn();

  await handleSubmit(
    { preventDefault: vi.fn() },
    false,
    {
      setError: vi.fn(),
      setSuccess: vi.fn(),
      setSubmitting: vi.fn(),
      title: 'Chicken Wraps',
      privacy: 'private',
      image: null,
      ingredients: [
        { name: 'Chicken', quantity: '200', measurement: 'g' },
        { name: '   ', quantity: '', measurement: '' },
      ],
      steps: [
        'Cook the chicken',
        '   ',
      ],
      navigate,
    }
  );

  const formData = callApi.mock.calls[0][1].body;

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
});

it('edits a recipe and navigates to the updated recipe', async () => {
  callApi.mockResolvedValue(20);

  const setError = vi.fn();
  const setSuccess = vi.fn();
  const setSubmitting = vi.fn();
  const navigate = vi.fn();

  await handleSubmit(
    { preventDefault: vi.fn() },
    true,
    {
      setError,
      setSuccess,
      setSubmitting,
      title: 'Updated Chicken Wraps',
      privacy: 'public',
      image: null,
      ingredients: [
        { name: 'Chicken', quantity: '200', measurement: 'g' },
      ],
      steps: ['Cook the chicken'],
      navigate,
    },
    '20'
  );
  
  expect(callApi).toHaveBeenCalledOnce();

  const [endpoint, options] = callApi.mock.calls[0];

  expect(endpoint).toBe('/api/recipes/20/edit');
  expect(options.method).toBe('PUT');

  const formData = options.body;

  expect(formData.get('title_in')).toBe('Updated Chicken Wraps');
  expect(formData.get('is_private_in')).toBe('false');

  expect(setSuccess).toHaveBeenCalledWith(
    'Your recipe has been created.'
  );

  expect(navigate).toHaveBeenCalledWith('/recipes/20');
  expect(setSubmitting).toHaveBeenNthCalledWith(1, true);
  expect(setSubmitting).toHaveBeenLastCalledWith(false);
});

it('shows a default error when recipe submission fails without a message', async () => {
  callApi.mockRejectedValue(new Error(''));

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
      ingredients: [
        { name: 'Chicken', quantity: '200', measurement: 'g' },
      ],
      steps: ['Cook the chicken'],
      navigate: vi.fn(),
    }
  );

  expect(setError).toHaveBeenCalledWith(
    'There was a problem creating your recipe.'
  );

  expect(setSubmitting).toHaveBeenLastCalledWith(false);
});