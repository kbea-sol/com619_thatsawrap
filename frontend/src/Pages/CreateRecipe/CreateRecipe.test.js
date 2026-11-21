import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import CreateRecipe from './CreateRecipe';
import {
  addIngredient,
  addStep,
  handleSubmit,
  removeIngredient,
  removeStep,
  updateIngredient,
  updateStep,
} from './CreateRecipeService';

vi.mock('./CreateRecipeService', () => ({
  addIngredient: vi.fn(),
  addStep: vi.fn(),
  createRecipe: vi.fn(),
  handleSubmit: vi.fn(),
  removeIngredient: vi.fn(),
  removeStep: vi.fn(),
  updateIngredient: vi.fn(),
  updateStep: vi.fn(),
}));

function renderCreateRecipe() {
  return render(
    <MemoryRouter>
      <CreateRecipe />
    </MemoryRouter>
  );
}

describe('CreateRecipe', () => {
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
    renderCreateRecipe();

    expect(screen.getByPlaceholderText('Title...')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ingredients' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Method' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create recipe' })).toBeInTheDocument();
  });

  it('allows the user to enter a recipe title', () => {
    renderCreateRecipe();

    const titleInput = screen.getByPlaceholderText('Title...');

    fireEvent.change(titleInput, {
      target: { value: 'Cheesy Chicken Wraps' },
    });

    expect(titleInput).toHaveValue('Cheesy Chicken Wraps');
  });

  it('allows the user to change recipe privacy', () => {
    renderCreateRecipe();

    const privacySelect = screen.getByLabelText('Recipe privacy');

    fireEvent.change(privacySelect, {
      target: { value: 'public' },
    });

    expect(privacySelect).toHaveValue('public');
  });

  it('adds an ingredient when the add ingredient button is clicked', () => {
    renderCreateRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add ingredient' })
    );

    expect(addIngredient).toHaveBeenCalled();
    expect(screen.getByLabelText('Ingredient 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Quantity for ingredient 1')).toBeInTheDocument();
  });

  it('updates an ingredient when its details are changed', () => {
    renderCreateRecipe();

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
    renderCreateRecipe();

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
    renderCreateRecipe();

    fireEvent.click(
      screen.getByRole('button', { name: '+ Add step' })
    );

    expect(addStep).toHaveBeenCalled();
    expect(screen.getByLabelText('Method step 1')).toBeInTheDocument();
  });

  it('updates a method step when its text is changed', () => {
    renderCreateRecipe();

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
    renderCreateRecipe();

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

    renderCreateRecipe();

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
    renderCreateRecipe();

    fireEvent.change(screen.getByPlaceholderText('Title...'), {
      target: { value: 'Cheesy Chicken Wraps' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Create recipe' })
    );

    expect(handleSubmit).toHaveBeenCalledWith(
        expect.any(Object),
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
        }
        );
  });
});
