import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';

import CreateRecipe from './CreateRecipe';
import { createRecipe } from './CreateRecipeService';

vi.mock('./CreateRecipeService', () => ({
  createRecipe: vi.fn(),
}));

describe('CreateRecipe', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createRecipe.mockResolvedValue({ success: true });
  });

  it('renders the recipe creation form', () => {
    render(<CreateRecipe />);

    expect(screen.getByRole('textbox', { name: 'Recipe title' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Recipe visibility' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create recipe/i })).toBeInTheDocument();
  });

  it('allows the user to add ingredients and method steps', async () => {
    const user = userEvent.setup();
    render(<CreateRecipe />);

    await user.click(screen.getByRole('button', { name: /add ingredient/i }));
    await user.click(screen.getByRole('button', { name: /add step/i }));

    expect(screen.getByRole('textbox', { name: 'Ingredient 2' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Method step 2' })).toBeInTheDocument();
  });

  it('submits the recipe details', async () => {
    const user = userEvent.setup();
    render(<CreateRecipe />);

    await user.type(screen.getByRole('textbox', { name: 'Recipe title' }), 'Tomato pasta');
    await user.type(screen.getByRole('textbox', { name: 'Ingredient 1' }), 'Tomatoes');
    await user.type(screen.getByRole('textbox', { name: 'Method step 1' }), 'Chop the tomatoes.');

    await user.click(screen.getByRole('button', { name: /create recipe/i }));

    await waitFor(() => {
      expect(createRecipe).toHaveBeenCalledWith({
        title: 'Tomato pasta',
        visibility: 'private',
        image: null,
        ingredients: ['Tomatoes'],
        steps: ['Chop the tomatoes.'],
      });
    });

    expect(await screen.findByRole('status')).toHaveTextContent('Your recipe has been created.');
  });

  it('shows a validation message when the title is missing', async () => {
    const user = userEvent.setup();
    render(<CreateRecipe />);

    await user.type(screen.getByRole('textbox', { name: 'Ingredient 1' }), 'Tomatoes');
    await user.type(screen.getByRole('textbox', { name: 'Method step 1' }), 'Chop tomatoes.');
    await user.click(screen.getByRole('button', { name: /create recipe/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a recipe title.');
    expect(createRecipe).not.toHaveBeenCalled();
  });
});
