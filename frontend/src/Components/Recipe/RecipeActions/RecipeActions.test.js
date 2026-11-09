import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import RecipeActions from './RecipeActions';
import {
  favouriteRecipe,
  likeRecipe,
  unfavouriteRecipe,
  unlikeRecipe,
} from './RecipeActionsService';
import { MemoryRouter } from 'react-router-dom';

const mockRecipeResponse = {
  recipe: {
    nb_likes: 12,
  },
  is_owned_by_current_user: false,
  is_favourited_by_current_user: false,
  is_liked_by_current_user: false,
};

describe('RecipeActions', () => {
  it('displays the Edit and Delete buttons when the current user owns the recipe', () => {
    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={{
            ...mockRecipeResponse,
            is_owned_by_current_user: true,
          }}
          handleRecipeAction={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('does not display the Edit button when the current user does not own the recipe', () => {
    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={mockRecipeResponse}
          handleRecipeAction={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('displays Favourite when the recipe is not favourited', () => {
    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={mockRecipeResponse}
          handleRecipeAction={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Favourite' })).toBeInTheDocument();
  });

  it('calls favouriteRecipe when Favourite is clicked', () => {
    const handleRecipeAction = vi.fn();

    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={mockRecipeResponse}
          handleRecipeAction={handleRecipeAction}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Favourite' }));

    expect(handleRecipeAction).toHaveBeenCalledOnce();
    expect(handleRecipeAction).toHaveBeenCalledWith(favouriteRecipe);
  });

  it('displays Unfavourite when the recipe is already favourited', () => {
    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={{
            ...mockRecipeResponse,
            is_favourited_by_current_user: true,
          }}
          handleRecipeAction={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Unfavourite' })).toBeInTheDocument();
  });

  it('calls unfavouriteRecipe when Unfavourite is clicked', () => {
    const handleRecipeAction = vi.fn();

    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={{
            ...mockRecipeResponse,
            is_favourited_by_current_user: true,
          }}
          handleRecipeAction={handleRecipeAction}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Unfavourite' }));

    expect(handleRecipeAction).toHaveBeenCalledOnce();
    expect(handleRecipeAction).toHaveBeenCalledWith(unfavouriteRecipe);
  });

  it('displays Like and the number of likes when the recipe is not liked', () => {
    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={mockRecipeResponse}
          handleRecipeAction={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Like (12)' })).toBeInTheDocument();
  });

  it('calls likeRecipe when Like is clicked', () => {
    const handleRecipeAction = vi.fn();

    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={mockRecipeResponse}
          handleRecipeAction={handleRecipeAction}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Like (12)' }));

    expect(handleRecipeAction).toHaveBeenCalledOnce();
    expect(handleRecipeAction).toHaveBeenCalledWith(likeRecipe);
  });

  it('displays Unlike when the recipe is already liked', () => {
    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={{
            ...mockRecipeResponse,
            is_liked_by_current_user: true,
          }}
          handleRecipeAction={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Unlike (12)' })).toBeInTheDocument();
  });

  it('calls unlikeRecipe when Unlike is clicked', () => {
    const handleRecipeAction = vi.fn();

    render(
      <MemoryRouter>
        <RecipeActions
          recipe_response={{
            ...mockRecipeResponse,
            is_liked_by_current_user: true,
          }}
          handleRecipeAction={handleRecipeAction}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Unlike (12)' }));

    expect(handleRecipeAction).toHaveBeenCalledOnce();
    expect(handleRecipeAction).toHaveBeenCalledWith(unlikeRecipe);
  });
});