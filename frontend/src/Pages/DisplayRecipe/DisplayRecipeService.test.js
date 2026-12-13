import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getRecipe } from './DisplayRecipeService';
import { callApi } from '../../api/api';

vi.mock('../../api/api', () => ({
  callApi: vi.fn(),
}));

describe('DisplayRecipeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls the API with the correct recipe endpoint', async () => {
    callApi.mockResolvedValue({});

    await getRecipe(1);

    expect(callApi).toHaveBeenCalledOnce();
    expect(callApi).toHaveBeenCalledWith('/api/recipes/1');
  });

  it('returns the recipe data received from the API', async () => {
    const mockRecipe = {
      recipe: {
        recipe_id: 1,
        title: 'Cheesy Chicken Wraps',
        nb_likes: 12,
      },
    };

    callApi.mockResolvedValue(mockRecipe);

    const result = await getRecipe(1);

    expect(result).toEqual(mockRecipe);
  });

  it('logs the recipe data to the console', async () => {
    const mockRecipe = { title: 'Cheesy Chicken Wraps' };
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    callApi.mockResolvedValue(mockRecipe);

    await getRecipe(1);

    expect(consoleSpy).toHaveBeenCalledWith('Recipe data:', mockRecipe);

    consoleSpy.mockRestore();
  });

  it('propagates errors from the API', async () => {
    const error = new Error('Failed to fetch recipe');

    callApi.mockRejectedValue(error);

    await expect(getRecipe(1)).rejects.toThrow('Failed to fetch recipe');
  });
});
