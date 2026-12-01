import { describe, it, expect, vi, beforeEach } from 'vitest';
import { callApi } from '../../../api/api';

import {
    interactWithComment,
    deleteComment,
    editComment,
} from './CommentService';

vi.mock('../../../api/api', () => ({
  callApi: vi.fn(),
}));

describe('CommentService', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

  describe('interactWithComment', () => {
    it('calls the API with the correct URL and request options', async () => {
      const response = { success: true };
      callApi.mockResolvedValue(response);

      const result = await interactWithComment(5, 'DELETE');

      expect(callApi).toHaveBeenCalledOnce();
      expect(callApi).toHaveBeenCalledWith('/api/comments/5', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      expect(result).toEqual(response);
    });

    it('includes the request body when one is supplied', async () => {
      callApi.mockResolvedValue({ success: true });

      const requestBody = { comment_text: 'Updated comment' };

      await interactWithComment(5, 'PUT', requestBody);

      expect(callApi).toHaveBeenCalledWith(
        '/api/comments/5',
        {
          method: 'PUT',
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

      await interactWithComment(5, 'DELETE', null);

      expect(callApi.mock.calls[0][1]).not.toHaveProperty('body');
    });

    it('throws an error when the API response indicates failure', async () => {
      callApi.mockResolvedValue({ success: false });

      await expect(
          interactWithComment(5, 'DELETE'),
      ).rejects.toThrow('Failed to delete comment:');
    });

    it('propagates errors thrown by callApi', async () => {
      callApi.mockRejectedValue(new Error('Network error'));

      await expect(
        interactWithComment(5, 'DELETE'),
      ).rejects.toThrow('Network error');
    });

    it('logs the request method and endpoint', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      callApi.mockResolvedValue({ success: true });

      await interactWithComment(5, 'DELETE');

      expect(consoleSpy).toHaveBeenCalledWith(
        'DELETE /api/comments/5',
      );

      consoleSpy.mockRestore();
    });
  });

  it('includes the API error message when the request fails', async () => {
      callApi.mockResolvedValue({
          success: false,
          message: 'Comment not found'
      });

      await expect(
          interactWithComment(5, 'DELETE')
      ).rejects.toThrow(
          'Failed to delete comment: Comment not found'
      );
  });

  describe('deleteComment', () => {
    it('sends a DELETE request for the specified comment', async () => {
      callApi.mockResolvedValue({ success: true });

      const result = await deleteComment(5);

      expect(callApi).toHaveBeenCalledWith(
        '/api/comments/5',
        expect.objectContaining({
          method: 'DELETE',
        }),
      );

      expect(result).toEqual({ success: true });
    });
  });

  describe('editComment', () => {
      it('sends a PUT request with the updated comment', async () => {
          callApi.mockResolvedValue({ success: true });

          const result = await editComment(5, 'Updated comment');

          expect(callApi).toHaveBeenCalledWith(
              '/api/comments/5',
              expect.objectContaining({
                  method: 'PUT',
                  body: JSON.stringify({
                      comment_text: 'Updated comment'
                  })
              })
          );

          expect(result).toEqual({ success: true });
      });

      it('throws an error when editing a comment fails', async () => {
          callApi.mockResolvedValue({
              success: false,
              message: 'Comment not found'
          });

          await expect(
              editComment(5, 'Updated comment')
          ).rejects.toThrow(
              'Failed to edit comment: Comment not found'
          );
      });
  });
});