import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import { getRecipe } from '../DisplayRecipe/DisplayRecipeService';
import CreateEditRecipe from './CreateEditRecipe';
import {
  addIngredient,
  addStep,
  handleSubmit,
  removeIngredient,
  removeStep,
  updateIngredient,
  updateStep,
} from './CreateEditRecipeService';
import { AuthProvider } from '../../api/auth/AuthContext';

vi.mock('./CreateEditRecipeService', () => ({
  addIngredient: vi.fn(),
  addStep: vi.fn(),
  createRecipe: vi.fn(),
  handleSubmit: vi.fn(),
  removeIngredient: vi.fn(),
  removeStep: vi.fn(),
  updateIngredient: vi.fn(),
  updateStep: vi.fn(),
  getMeasurementOptions: vi.fn().mockResolvedValue([
  { measurement_id: 1, metric_unit: 'g' },
  { measurement_id: 2, metric_unit: 'ml' }
])
}));
vi.mock('../DisplayRecipe/DisplayRecipeService', () => ({
  getRecipe: vi.fn()
}));
vi.mock('../../api/auth/AuthContext', () => ({
  useAuthContext: vi.fn(() => ({
    user: { username: 'test-user', units: 'metric' }
  }))
}));
vi.mock('../../api/pref/PreferenceContext', () => ({
  usePreferencesContext: vi.fn(() => ({
    metricUnits: true
  }))
}));
vi.mock('../../utils/convertImage', () => ({
  convertImage: vi.fn().mockImplementation(async (file) => file),
}));

function renderCreateEditRecipe(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<CreateEditRecipe />} />
        <Route path="/recipe/:recipe_id" element={<CreateEditRecipe />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('CreateEditRecipe', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    addIngredient.mockImplementation((setIngredients) => {
      setIngredients([
        {
          name: '',
          quantity: '',
          measurement: '',
        },
      ]);
    });

    addStep.mockImplementation((setSteps) => {
      setSteps(['']);
    });

    removeIngredient.mockImplementation((index, setIngredients) => {
      setIngredients((previous) =>
        previous.filter((_, i) => i !== index)
      );
    });

    removeStep.mockImplementation((index, setSteps) => {
      setSteps((previous) =>
        previous.filter((_, i) => i !== index)
      );
    });
  });

  it('displays the create recipe form', () => {
    renderCreateEditRecipe();

    expect(screen.getByPlaceholderText('Title...')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ingredients' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Method' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create recipe' })).toBeInTheDocument();
  });

  it('allows the user to enter a recipe title', () => {
    renderCreateEditRecipe();

    const titleInput = screen.getByPlaceholderText('Title...');

    fireEvent.change(titleInput, {
      target: { value: 'Cheesy Chicken Wraps' },
    });

    expect(titleInput).toHaveValue('Cheesy Chicken Wraps');
  });

  it('allows the user to change recipe privacy', () => {
    renderCreateEditRecipe();

    const privacySelect = screen.getByLabelText('Recipe privacy');

    fireEvent.change(privacySelect, {
      target: { value: 'public' },
    });

    expect(privacySelect).toHaveValue('public');
  });

  it('adds an ingredient when the add ingredient button is clicked', () => {
    renderCreateEditRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add ingredient' })
    );

    expect(addIngredient).toHaveBeenCalled();
    expect(screen.getByLabelText('Ingredient 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Quantity for ingredient 1')).toBeInTheDocument();
  });

  it('updates an ingredient when its details are changed', () => {
    renderCreateEditRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add ingredient' })
    );

    fireEvent.change(screen.getByLabelText('Ingredient 1'), {
      target: { value: 'Chicken' },
    });

    expect(updateIngredient).toHaveBeenCalledWith(
      0,
      'name',
      'Chicken',
      expect.any(Function)
    );
  });

  it('removes an ingredient when the remove button is clicked', () => {
    renderCreateEditRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add ingredient' })
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove ingredient 1' })
    );

    expect(removeIngredient).toHaveBeenCalledWith(
      0,
      expect.any(Function)
    );

    expect(screen.queryByLabelText('Ingredient 1')).not.toBeInTheDocument();
  });

  it('adds a method step when the add step button is clicked', () => {
    renderCreateEditRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add step' })
    );

    expect(addStep).toHaveBeenCalled();
    expect(screen.getByLabelText('Method step 1')).toBeInTheDocument();
  });

  it('updates a method step when its text is changed', () => {
    renderCreateEditRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add step' })
    );

    fireEvent.change(screen.getByLabelText('Method step 1'), {
      target: { value: 'Cook the chicken.' },
    });

    expect(updateStep).toHaveBeenCalledWith(
      0,
      'Cook the chicken.',
      expect.any(Function)
    );
  });

  it('removes a method step when the remove button is clicked', () => {
    renderCreateEditRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add step' })
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove method step 1' })
    );

    expect(removeStep).toHaveBeenCalledWith(
      0,
      expect.any(Function)
    );

    expect(screen.queryByLabelText('Method step 1')).not.toBeInTheDocument();
  });

  it('displays a preview when an image is uploaded', async () => {
    const mockUrl = 'blob:mock-image-url';

    globalThis.URL.createObjectURL = vi.fn(() => mockUrl);
    globalThis.URL.revokeObjectURL = vi.fn();

    renderCreateEditRecipe();

    const image = new File(['fake image'], 'recipe.jpg', {
      type: 'image/jpeg',
    });

    fireEvent.change(screen.getByLabelText('Upload recipe image'), {
      target: { files: [image] },
    });

    expect(await screen.findByRole('img', {
      name: 'Recipe preview',
    })).toHaveAttribute('src', mockUrl);
  });

  it('calls handleSubmit when the form is submitted', () => {
    renderCreateEditRecipe();

    fireEvent.change(screen.getByPlaceholderText('Title...'), {
      target: { value: 'Cheesy Chicken Wraps' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Create recipe' })
    );

    expect(handleSubmit).toHaveBeenCalledWith(
        expect.any(Object),
        false,
        {
            setError: expect.any(Function),
            setSuccess: expect.any(Function),
            setSubmitting: expect.any(Function),
            title: 'Cheesy Chicken Wraps',
            privacy: 'private',
            image: null,
            ingredients: [],
            steps: [],
            navigate: expect.any(Function),
        },
        undefined
        );
  });
});

it('loads an existing recipe for editing', async () => {
  getRecipe.mockResolvedValue({
    recipe: {
      title: 'Cheesy Chicken Wraps',
      is_private: false,
      ingredients: [
        {
          ingredient_name: 'Chicken',
          metric_quantity: '200',
          metric_unit: 'g',
          imperial_quantity: '7',
          imperial_unit: 'oz'
        }
      ],
      steps: [
        { instruction: 'Cook the chicken' }
      ],
      image_blob: null
    }
  });

  renderCreateEditRecipe('/recipe/1');

  expect(await screen.findByDisplayValue('Cheesy Chicken Wraps'))
    .toBeInTheDocument();

  expect(screen.getByDisplayValue('Chicken')).toBeInTheDocument();
  expect(screen.getByDisplayValue('200')).toBeInTheDocument();
  
  const dropdowns = screen.getAllByRole('combobox');
  expect(dropdowns[0]).toHaveValue('public');

  expect(screen.getByDisplayValue('Cook the chicken'))
    .toBeInTheDocument();

  expect(screen.getByRole('button', { name: 'Edit recipe' }))
    .toBeInTheDocument();

  expect(getRecipe).toHaveBeenCalledWith('1');
});

it('updates an ingredient quantity', () => {
  renderCreateEditRecipe();

  fireEvent.click(
    screen.getByRole('button', { name: '+ Add ingredient' })
  );

  fireEvent.change(
    screen.getByLabelText('Quantity for ingredient 1'),
    { target: { value: '200' } }
  );

  expect(updateIngredient).toHaveBeenCalledWith(
    0,
    'quantity',
    '200',
    expect.any(Function)
  );
});

it('allows the user to change an uploaded image', async () => {
  const mockUrl = 'blob:mock-image-url';

  globalThis.URL.createObjectURL = vi.fn(() => mockUrl);
  globalThis.URL.revokeObjectURL = vi.fn();

  renderCreateEditRecipe();

  const fileInput = screen.getByLabelText('Upload recipe image');
  const clickSpy = vi.spyOn(fileInput, 'click');

  const image = new File(['fake image'], 'recipe.jpg', {
    type: 'image/jpeg'
  });

  fireEvent.change(fileInput, {
    target: { files: [image] }
  });

  // Wait for image conversion and preview rendering
  const changeButton = await screen.findByRole('button', {
    name: 'Change image'
  });

  fireEvent.click(changeButton);

  expect(clickSpy).toHaveBeenCalled();
});

it('displays an error message when recipe submission fails', async () => {
  handleSubmit.mockImplementation(
    (event, isEditing, { setError }) => {
      setError('Failed to create recipe');
    }
  );

  renderCreateEditRecipe();

  fireEvent.change(screen.getByLabelText('Recipe title'), {
    target: { value: 'Test recipe' }
  });

  fireEvent.click(screen.getByRole('button', {
    name: 'Create recipe'
  }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Failed to create recipe'
  );
});

it('disables the submit button while submitting', async () => {
  handleSubmit.mockImplementation(
    (event, isEditing, { setSubmitting }) => {
      setSubmitting(true);
    }
  );

  renderCreateEditRecipe('/recipe/1');

  fireEvent.change(screen.getByLabelText('Recipe title'), {
    target: { value: 'Test recipe' }
  });

  fireEvent.click(screen.getByRole('button', {
    name: 'Edit recipe'
  }));

  expect(screen.getByRole('button', {
    name: 'Editing recipe...'
  })).toBeDisabled();
});