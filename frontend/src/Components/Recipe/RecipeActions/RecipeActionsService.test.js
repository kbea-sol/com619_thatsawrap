import { describe, it, expect, vi, beforeEach } from 'vitest';
import { callApi } from '../../../api/api';

import {
  interactWithRecipe,
  likeRecipe,
  unlikeRecipe,
  favouriteRecipe,
  unfavouriteRecipe,
} from './RecipeActionsService';

vi.mock('../../../api/api', () => ({
  callApi: vi.fn(),
}));

describe('RecipeActionsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('interactWithRecipe', () => {
    it('calls the API with the correct URL and request options', async () => {
      const response = { success: true };
      callApi.mockResolvedValue(response);

      const result = await interactWithRecipe(1, 'PUT', '/like');

      expect(callApi).toHaveBeenCalledOnce();
      expect(callApi).toHaveBeenCalledWith('/api/recipes/1/like', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      expect(result).toEqual(response);
    });

    it('includes the request body when one is supplied', async () => {
      callApi.mockResolvedValue({ success: true });

      const requestBody = { comment_text: 'Really tasty!' };

      await interactWithRecipe(1, 'POST', '/comments', requestBody);

      expect(callApi).toHaveBeenCalledWith(
        '/api/recipes/1/comments',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(requestBody),
        },
      );
    });

    it('does not include a request body when null is supplied', async () => {
      callApi.mockResolvedValue({ success: true });

      await interactWithRecipe(1, 'PUT', '/like', null);

      expect(callApi.mock.calls[0][1]).not.toHaveProperty('body');
    });

    it('throws an error when the API response indicates failure', async () => {
      callApi.mockResolvedValue({ success: false });

      await expect(
        interactWithRecipe(1, 'PUT', '/like'),
      ).rejects.toThrow('Failed to like recipe:');
    });

    it('propagates errors thrown by callApi', async () => {
      callApi.mockRejectedValue(new Error('Network error'));

      await expect(
        interactWithRecipe(1, 'PUT', '/like'),
      ).rejects.toThrow('Network error');
    });

    it('logs the request method and endpoint', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      callApi.mockResolvedValue({ success: true });

      await interactWithRecipe(1, 'PUT', '/like');

      expect(consoleSpy).toHaveBeenCalledWith('PUT /api/recipes/1/like');

      consoleSpy.mockRestore();
    });
  });

  describe('likeRecipe', () => {
    it('sends a PUT request to like a recipe', async () => {
      callApi.mockResolvedValue({ success: true });

      await likeRecipe(1);

      expect(callApi).toHaveBeenCalledWith(
        '/api/recipes/1/like',
        expect.objectContaining({ method: 'PUT' }),
      );
    });
  });

  describe('unlikeRecipe', () => {
    it('sends a DELETE request to unlike a recipe', async () => {
      callApi.mockResolvedValue({ success: true });

      await unlikeRecipe(1);

      expect(callApi).toHaveBeenCalledWith(
        '/api/recipes/1/like',
        expect.objectContaining({ method: 'DELETE' }),
      );
    });
  });

  describe('favouriteRecipe', () => {
    it('sends a PUT request to favourite a recipe', async () => {
      callApi.mockResolvedValue({ success: true });

      await favouriteRecipe(1);

      expect(callApi).toHaveBeenCalledWith(
        '/api/recipes/1/favourite',
        expect.objectContaining({ method: 'PUT' }),
      );
    });
  });

  describe('unfavouriteRecipe', () => {
    it('sends a DELETE request to unfavourite a recipe', async () => {
      callApi.mockResolvedValue({ success: true });

      await unfavouriteRecipe(1);

      expect(callApi).toHaveBeenCalledWith(
        '/api/recipes/1/favourite',
        expect.objectContaining({ method: 'DELETE' }),
      );
    });
  });
});