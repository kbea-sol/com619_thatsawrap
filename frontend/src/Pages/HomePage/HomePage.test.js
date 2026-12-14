import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import HomePage from './HomePage';
import { useAuthContext } from '../../api/auth/AuthContext';

// mock all api calls
import { getAllRecipes, getUsersRecipes, getUsersFavouriteRecipes } from './HomePageService';

vi.mock('../../api/auth/AuthContext', () => ({
  useAuthContext: vi.fn(),
}));

vi.mock('./HomePageService', () => ({
  getAllRecipes: vi.fn(),
  getUsersRecipes: vi.fn(),
  getUsersFavouriteRecipes: vi.fn(),
}));

vi.mock('../../Components/RecipeCard/RecipeCard', () => ({
  default: ({ recipe }) => <div>{recipe['recipe_title']}</div>,
}));

const defaultUserAgent = window.navigator.userAgent;

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(window.navigator, 'userAgent', {
    configurable: true,
    value: defaultUserAgent,
  });

  getAllRecipes.mockResolvedValue([
    {
      recipe_id: 1,
      created_by_account: 10,
      recipe_title: 'Wow! Really Awesome Purrito',
      recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
      is_private: false,
      username: 'aidanwilliams67',
    },
    {
      recipe_id: 2,
      created_by_account: 10,
      recipe_title: 'Caesar and Desist!',
      recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
      is_private: false,
      username: 'aidanwilliams67',
    },
  ]);

  useAuthContext.mockReturnValue({ user: null });
  getUsersRecipes.mockResolvedValue([]);
  getUsersFavouriteRecipes.mockResolvedValue([]);
});

describe('HomePage', () => {
  it('warns unsupported browsers and allows the user to continue', async () => {
    Object.defineProperty(window.navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 Firefox/120.0',
    });

    render(<HomePage />);

    expect(
      await screen.findByRole('dialog', { name: 'Browser compatibility notice' }),
    ).toHaveTextContent('please use Google Chrome or Microsoft Edge');

    fireEvent.click(screen.getByRole('button', { name: 'Continue anyway' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each([
    ['Chrome', 'Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36'],
    ['Edge', 'Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0'],
  ])('does not warn users on %s', async (_browser, userAgent) => {
    Object.defineProperty(window.navigator, 'userAgent', {
      configurable: true,
      value: userAgent,
    });

    render(<HomePage />);

    expect(await screen.findByText('All recipes')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('displays banner image', async () => {
    render(<HomePage />);

    expect(
      await screen.findByRole('img', {
        name: 'Yorkshire Pudding Wrap',
      }),
    ).toBeInTheDocument();
  });

  it('displays banner text', async () => {
    render(<HomePage />);

    expect(await screen.findByText('Wrap yourself in joy')).toBeInTheDocument();
  });

  it('displays all recipes heading', async () => {
    render(<HomePage />);

    expect(await screen.findByText('All recipes')).toBeInTheDocument();
  });

  it('displays all recipes from getAllRecipes', async () => {
    render(<HomePage />);

    expect(await screen.findByText('Wow! Really Awesome Purrito')).toBeInTheDocument();
    expect(await screen.findByText('Caesar and Desist!')).toBeInTheDocument();
  });

  it('displays guest text when in guest mode instead of user recipes', async () => {
    render(<HomePage />);

    expect(
      await screen.findByText('Log in to view your recipes and your favourites!'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Your recipes')).not.toBeInTheDocument();
    expect(screen.queryByText('Your FAVOURITE recipes')).not.toBeInTheDocument();
  });

  it('displays user recipes when available', async () => {
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });

    getUsersRecipes.mockResolvedValue([
      {
        recipe_id: 1,
        created_by_account: 10,
        recipe_title: 'Recipe 3',
        recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
        is_private: false,
        username: 'aidanwilliams67',
      },
      {
        recipe_id: 2,
        created_by_account: 10,
        recipe_title: 'Recipe 4',
        recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
        is_private: false,
        username: 'aidanwilliams67',
      },
    ]);

    render(<HomePage />);

    expect(await screen.findByText('Recipe 3')).toBeInTheDocument();
    expect(await screen.findByText('Recipe 4')).toBeInTheDocument();
  });

  it('displays user favourite recipes when available', async () => {
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });

    getUsersFavouriteRecipes.mockResolvedValue([
      {
        recipe_id: 1,
        created_by_account: 10,
        recipe_title: 'Recipe 5',
        recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
        is_private: false,
        username: 'aidanwilliams67',
      },
      {
        recipe_id: 2,
        created_by_account: 10,
        recipe_title: 'Recipe 6',
        recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
        is_private: false,
        username: 'aidanwilliams67',
      },
    ]);

    render(<HomePage />);

    expect(await screen.findByText('Recipe 5')).toBeInTheDocument();
    expect(await screen.findByText('Recipe 6')).toBeInTheDocument();
  });

  it('hides user recipes when the user logs out', async () => {
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });
    getUsersRecipes.mockResolvedValue([
      {
        recipe_id: 3,
        recipe_title: 'Private recipe',
        recipe_image_blob: 'SeCrEtEnCoDeDwRaP',
        username: 'testuser',
      },
    ]);

    const { rerender } = render(<HomePage />);
    expect(await screen.findByText('Private recipe')).toBeInTheDocument();

    useAuthContext.mockReturnValue({ user: null });
    rerender(<HomePage />);

    expect(
      await screen.findByText('Log in to view your recipes and your favourites!'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Private recipe')).not.toBeInTheDocument();
  });

  it('displays an error when fetching all recipes fails', async () => {
    getAllRecipes.mockRejectedValueOnce(new Error('Failed to fetch recipes'));

    render(<HomePage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch recipes');

    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('does not fetch personal recipes for a guest', async () => {
    render(<HomePage />);

    expect(
      await screen.findByText('Log in to view your recipes and your favourites!'),
    ).toBeInTheDocument();
    expect(getUsersRecipes).not.toHaveBeenCalled();
    expect(getUsersFavouriteRecipes).not.toHaveBeenCalled();
  });

  it('displays an error when fetching user recipes fails', async () => {
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });

    getUsersRecipes.mockRejectedValueOnce(new Error('Failed to fetch user recipes'));

    render(<HomePage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch user recipes');
  });

  it('displays an error when fetching favourite recipes fails', async () => {
    useAuthContext.mockReturnValue({ user: { username: 'testuser' } });

    getUsersRecipes.mockResolvedValue([]);

    getUsersFavouriteRecipes.mockRejectedValueOnce(new Error('Failed to fetch favourite recipes'));

    render(<HomePage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch favourite recipes');
  });

  it('retries loading homepage data when Try again is clicked', async () => {
    getAllRecipes.mockRejectedValueOnce(new Error('Network error')).mockResolvedValueOnce([
      {
        recipe_id: 1,
        recipe_title: 'Successfully Loaded Recipe',
      },
    ]);

    render(<HomePage />);

    // Wait for the initial error
    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');

    // Retry
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    // Check that the homepage loads successfully
    expect(await screen.findByText('Successfully Loaded Recipe')).toBeInTheDocument();

    expect(getAllRecipes).toHaveBeenCalledTimes(2);
  });
});
