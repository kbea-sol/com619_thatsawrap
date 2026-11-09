import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RecipeDetails from './RecipeDetails';

const mockRecipeResponse = {
  recipe: {
    title: 'Cheesy Chicken Wraps',
    nb_likes: 12,
    ingredients: [
      { ingredient_id: 1, name: 'Chicken breast' },
      { ingredient_id: 2, name: 'Cheddar cheese' },
      { ingredient_id: 3, name: 'Tortilla wraps' },
    ],
    steps: [
      { step_number: 1, instruction: 'Cook the chicken.' },
      { step_number: 2, instruction: 'Grate the cheese.' },
      { step_number: 3, instruction: 'Assemble the wraps.' },
    ],
  },
  is_owned_by_current_user: true,
  is_favourited_by_current_user: false,
  is_liked_by_current_user: false,
};

describe('RecipeDetails', () => {
  it('displays the recipe title', () => {
    render(
      <RecipeDetails
        recipe_response={mockRecipeResponse}
        handleRecipeAction={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Cheesy Chicken Wraps' }),
    ).toBeInTheDocument();
  });

  it('displays the action buttons', () => {
    render(
      <RecipeDetails
        recipe_response={mockRecipeResponse}
        handleRecipeAction={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Favourite' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Like (12)' })).toBeInTheDocument();
  });

  it('displays all ingredients', () => {
    render(
      <RecipeDetails
        recipe_response={mockRecipeResponse}
        handleRecipeAction={vi.fn()}
      />,
    );

    mockRecipeResponse.recipe.ingredients.forEach((ingredient) => {
      expect(screen.getByText(ingredient.name)).toBeInTheDocument();
    });
  });

  it('displays all method steps', () => {
    render(
      <RecipeDetails
        recipe_response={mockRecipeResponse}
        handleRecipeAction={vi.fn()}
      />,
    );

    mockRecipeResponse.recipe.steps.forEach((step) => {
      expect(screen.getByText(step.instruction)).toBeInTheDocument();
    });
  });

  it('displays an unchecked checkbox for each ingredient', () => {
    render(
      <RecipeDetails
        recipe_response={mockRecipeResponse}
        handleRecipeAction={vi.fn()}
      />,
    );

    const checkboxes = screen.getAllByRole('checkbox');

    expect(checkboxes).toHaveLength(
      mockRecipeResponse.recipe.ingredients.length,
    );

    checkboxes.forEach((checkbox) => {
      expect(checkbox).not.toBeChecked();
    });
  });

  it('displays the Ingredients and Method headings', () => {
    render(
      <RecipeDetails
        recipe_response={mockRecipeResponse}
        handleRecipeAction={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Ingredients' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Method' })).toBeInTheDocument();
  });
});