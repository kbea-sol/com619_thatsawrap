import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import HomePage from './HomePage';
import { useAuthContext } from '../../api/auth/AuthContext';

// mock all api calls
import {
    getAllRecipes,
    getUsersRecipes,
    getUsersFavouriteRecipes
} from './HomePageService'

vi.mock('../../api/auth/AuthContext', () => ({
    useAuthContext: vi.fn()
}));

vi.mock('./HomePageService', () => ({
    getAllRecipes: vi.fn(),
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

    useAuthContext.mockReturnValue({ user: null });
    getUsersRecipes.mockResolvedValue([]);
    getUsersFavouriteRecipes.mockResolvedValue([]);
})

describe('HomePage', () => {

  it('displays banner image', () => {
    render(<HomePage />);

    expect(screen.getByRole('img')).toBeInTheDocument();
  });

  it('displays banner test', () => {
    render(<HomePage />);

    expect(screen.getByText("Wrap yourself in joy")).toBeInTheDocument();
  });

  it('displays all recipes heading', () => {
    render(<HomePage />);

    expect(screen.getByText("All recipes")).toBeInTheDocument();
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

    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });
    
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
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });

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

  it('hides user recipes when the user logs out', async () => {
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });
    getUsersRecipes.mockResolvedValue([
      {
        "recipe_id": 3,
        "recipe_title": "Private recipe",
        "recipe_image_blob": "SeCrEtEnCoDeDwRaP",
        "username": "testuser",
      }
    ]);

    const { rerender } = render(<HomePage />);
    expect(await screen.findByText('Private recipe')).toBeInTheDocument();

    useAuthContext.mockReturnValue({ user: null });
    rerender(<HomePage />);

    expect(screen.getByText('Log in to view your recipes and your favourites!')).toBeInTheDocument();
    expect(screen.queryByText('Private recipe')).not.toBeInTheDocument();
  });

});