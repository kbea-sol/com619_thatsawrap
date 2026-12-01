import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import HomePage from './HomePage';

// mock all api calls
import {
    getAllRecipes,
    getCurrentUser,
    getUsersRecipes,
    getUsersFavouriteRecipes
} from './HomePageService'

vi.mock('./HomePageService', () => ({
    getAllRecipes: vi.fn(),
    getCurrentUser: vi.fn(),
    getUsersRecipes: vi.fn(),
    getUsersFavouriteRecipes: vi.fn()
}));

vi.mock('../../Components/RecipeCard/RecipeCard', () => ({
    default: ({ recipe }) => (
        <div>
            {recipe['recipe_title']}
        </div>
    )
}))

beforeEach(() => {
    vi.clearAllMocks();

    getAllRecipes.mockResolvedValue([
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "recipe_title": "Wow! Really Awesome Purrito",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "recipe_title": "Caesar and Desist!",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        }
    ,]);

    // set other return values to mock guest user
    getCurrentUser.mockResolvedValue(null);
    getUsersRecipes.mockResolvedValue([]);
    getUsersFavouriteRecipes.mockResolvedValue([]);
})

describe('HomePage', () => {

  it('displays banner image', async () => {
    render(<HomePage />);

    expect(
        await screen.findByRole('img', {
            name: 'Yorkshire Pudding Wrap'
        })
    ).toBeInTheDocument();
  });

  it('displays banner text', async () => {
    render(<HomePage />);

    expect(
        await screen.findByText('Wrap yourself in joy')
    ).toBeInTheDocument();
  });

  it('displays all recipes heading', async () => {
    render(<HomePage />);

    expect(
        await screen.findByText('All recipes')
    ).toBeInTheDocument();
  });

  it('displays all recipes from getAllRecipes', async () => {
    render(<HomePage />);

    expect(await screen.findByText("Wow! Really Awesome Purrito")).toBeInTheDocument();
    expect(await screen.findByText("Caesar and Desist!")).toBeInTheDocument();

  });

  it('displays guest text when in guest mode instead of user recipes', async () => {
    render(<HomePage />);

    expect(await screen.findByText("Log in to view your recipes and your favourites!")).toBeInTheDocument();
    expect(screen.queryByText('Your recipes')).not.toBeInTheDocument();
    expect(screen.queryByText('Your FAVOURITE recipes')).not.toBeInTheDocument();

  });

  it('displays user recipes when available', async () => {

    getCurrentUser.mockResolvedValue(1);
    
    getUsersRecipes.mockResolvedValue([
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "recipe_title": "Recipe 3",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "recipe_title": "Recipe 4",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        }
    ]);


    render(<HomePage />);

    expect(await screen.findByText("Recipe 3")).toBeInTheDocument();
    expect(await screen.findByText("Recipe 4")).toBeInTheDocument();

  });

  it('displays user favourite recipes when available', async () => {
    getCurrentUser.mockResolvedValue(1);

    getUsersFavouriteRecipes.mockResolvedValue([
        {
            "recipe_id": 1,
            "created_by_account": 10,
            "recipe_title": "Recipe 5",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        },
        {
            "recipe_id": 2,
            "created_by_account": 10,
            "recipe_title": "Recipe 6",
            "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
            "is_private": false,
            "username": "aidanwilliams67",
        }
    ]);

    render(<HomePage />);

    expect(await screen.findByText("Recipe 5")).toBeInTheDocument();
    expect(await screen.findByText("Recipe 6")).toBeInTheDocument();

  });


  it('displays an error when fetching all recipes fails', async () => {
    getAllRecipes.mockRejectedValueOnce(
      new Error('Failed to fetch recipes')
    );

    render(<HomePage />);

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Failed to fetch recipes');

    expect(screen.getByRole('button', { name: 'Try again' }))
      .toBeInTheDocument();
  });

  it('displays an error when fetching the current user fails', async () => {
    getCurrentUser.mockRejectedValueOnce(
      new Error('Failed to fetch current user')
    );

    render(<HomePage />);

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Failed to fetch current user');

    expect(screen.getByRole('button', { name: 'Try again' }))
      .toBeInTheDocument();
  });

  it('displays an error when fetching user recipes fails', async () => {
    getCurrentUser.mockResolvedValue(1);

    getUsersRecipes.mockRejectedValueOnce(
      new Error('Failed to fetch user recipes')
    );

    render(<HomePage />);

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Failed to fetch user recipes');
  });

  it('displays an error when fetching favourite recipes fails', async () => {
    getCurrentUser.mockResolvedValue(1);

    getUsersRecipes.mockResolvedValue([]);

    getUsersFavouriteRecipes.mockRejectedValueOnce(
      new Error('Failed to fetch favourite recipes')
    );

    render(<HomePage />);

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Failed to fetch favourite recipes');
  });

  it('retries loading homepage data when Try again is clicked', async () => {
    getAllRecipes
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce([
        {
          recipe_id: 1,
          recipe_title: 'Successfully Loaded Recipe'
        }
      ]);

    render(<HomePage />);

    // Wait for the initial error
    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Network error');

    // Retry
    fireEvent.click(
      screen.getByRole('button', { name: 'Try again' })
    );

    // Check that the homepage loads successfully
    expect(
      await screen.findByText('Successfully Loaded Recipe')
    ).toBeInTheDocument();

    expect(getAllRecipes).toHaveBeenCalledTimes(2);
  });


});