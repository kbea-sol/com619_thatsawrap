import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import DisplayRecipe from './DisplayRecipe';
import { getRecipe } from './DisplayRecipeService';
import { useAuthContext } from '../../api/auth/AuthContext';
import { usePreferencesContext } from '../../api/pref/PreferenceContext';
import {
  likeRecipe,
} from '../../Components/Recipe/RecipeActions/RecipeActionsService';

vi.mock('./DisplayRecipeService', () => ({
  getRecipe: vi.fn(),
}));

vi.mock('../../api/auth/AuthContext', () => ({
  useAuthContext: vi.fn(),
}));

vi.mock('../../api/pref/PreferenceContext', () => ({
  usePreferencesContext: vi.fn(),
}));

vi.mock('../../Components/Recipe/RecipeActions/RecipeActionsService', () => ({
  deleteRecipe: vi.fn(),
  favouriteRecipe: vi.fn(),
  likeRecipe: vi.fn(),
  unfavouriteRecipe: vi.fn(),
  unlikeRecipe: vi.fn(),
}));

const mockRecipe = {
  recipe: {
    recipe_id: 1,
    title: 'Cheesy Chicken Wraps',
    image_blob: 'base64,abc123',
    nb_likes: 12,
    ingredients: [
      {
        ingredient_id: 1,
        ingredient_name: 'Chicken breast',
        metric_quantity: 200,
        imperial_quantity: 7,
        metric_unit: 'g',
        imperial_unit: 'oz',
      },
      {
        ingredient_id: 2,
        ingredient_name: 'Cheddar cheese',
        metric_quantity: 100,
        imperial_quantity: 4,
        metric_unit: 'g',
        imperial_unit: 'oz',
      },
    ],
    steps: [
      { step_number: 1, instruction: 'Cook the chicken.' },
      { step_number: 2, instruction: 'Assemble the wraps.' },
    ],
    comments: [
      {
        comment_id: 1,
        account_id: 5,
        account_username: 'Aidan',
        comment_text: 'Really tasty!',
      },
      {
        comment_id: 2,
        account_id: 8,
        account_username: 'Kathryn',
        comment_text: 'Easy to make!',
      },
    ],
  },
  is_owned_by_current_user: false,
  is_favourited_by_current_user: false,
  is_liked_by_current_user: false,
};

function renderDisplayRecipe() {
  return render(
    <MemoryRouter initialEntries={['/recipe/1']}>
      <Routes>
        <Route path="/recipe/:recipe_id" element={<DisplayRecipe />} />
        <Route path="/login" element={<h1>Login Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('DisplayRecipe', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthContext.mockReturnValue({
        user: {
            account_id: 5,
            username: 'Aidan',
        },
    });

    usePreferencesContext.mockReturnValue({
        darkMode: false,
        metricUnits: true,
    });

    getRecipe.mockResolvedValue(mockRecipe);
  });

  it('displays a loading message while the recipe is being fetched', () => {
    getRecipe.mockReturnValue(new Promise(() => {}));

    renderDisplayRecipe();

    expect(screen.getByText('Loading recipe...')).toBeInTheDocument();
  });

  it('requests the recipe using the recipe ID from the URL', async () => {
    renderDisplayRecipe();

    await screen.findByRole('heading', {
      name: 'Cheesy Chicken Wraps',
    });

    expect(getRecipe).toHaveBeenCalledWith('1');
  });

  it('displays the recipe title', async () => {
    renderDisplayRecipe();

    expect(
      await screen.findByRole('heading', {
        name: 'Cheesy Chicken Wraps',
      }),
    ).toBeInTheDocument();
  });

  it('displays the recipe image', async () => {
    renderDisplayRecipe();

    const image = await screen.findByRole('img', {
      name: 'Cheesy Chicken Wraps',
    });

    expect(image).toHaveAttribute(
      'src',
      'data:image/jpeg;base64,' + mockRecipe.recipe.image_blob,
    );
  });

  it('displays the recipe ingredients and method', async () => {
    renderDisplayRecipe();

    expect(await screen.findByText('200g Chicken breast')).toBeInTheDocument();
    expect(await screen.findByText('100g Cheddar cheese')).toBeInTheDocument();

    for (const step of mockRecipe.recipe.steps) {
        expect(await screen.findByText(step.instruction)).toBeInTheDocument();
    }
});

  it('displays the recipe comments', async () => {
    renderDisplayRecipe();

    for (const comment of mockRecipe.recipe.comments) {
      expect(await screen.findByText(comment.comment_text)).toBeInTheDocument();
    }
  });

  it('displays the comments section heading', async () => {
    renderDisplayRecipe();

    expect(
      await screen.findByRole('heading', {
        name: 'Comments',
      }),
    ).toBeInTheDocument();
  });

  it('redirects unauthenticated users to the login page when they attempt an action', async () => {
    useAuthContext.mockReturnValue({ user: null });

    renderDisplayRecipe();

    fireEvent.click(
      await screen.findByRole('button', { name: 'Like (12)' }),
    );

    expect(
      await screen.findByRole('heading', { name: 'Login Page' }),
    ).toBeInTheDocument();

    expect(likeRecipe).not.toHaveBeenCalled();
  });

  it('executes an action and refreshes the recipe when the user is authenticated', async () => {
    const updatedRecipe = {
      ...mockRecipe,
      recipe: {
        ...mockRecipe.recipe,
        nb_likes: 13,
      },
      is_liked_by_current_user: true,
    };

    getRecipe
      .mockResolvedValueOnce(mockRecipe)
      .mockResolvedValueOnce(updatedRecipe);

    likeRecipe.mockResolvedValue(true);

    renderDisplayRecipe();

    fireEvent.click(
      await screen.findByRole('button', { name: 'Like (12)' }),
    );

    await waitFor(() => {
      expect(likeRecipe).toHaveBeenCalledWith(1);
      expect(getRecipe).toHaveBeenCalledTimes(2);
    });

    expect(
      await screen.findByRole('button', { name: 'Unlike (13)' }),
    ).toBeInTheDocument();
  });
});