import { describe, it, expect, vi, beforeEach } from 'vitest';
import { addComment } from './CommentSectionService';
import { interactWithRecipe } from '../RecipeActions/RecipeActionsService';

vi.mock('../RecipeActions/RecipeActionsService', () => ({
    interactWithRecipe: vi.fn()
}));

describe('addComment', () => {
    beforeEach(() => {
        interactWithRecipe.mockReset();
    });

    it('calls interactWithRecipe with the correct parameters', async () => {
        interactWithRecipe.mockResolvedValue({ success: true });

        await addComment(1, 'Really tasty!');

        expect(interactWithRecipe).toHaveBeenCalledWith(
            1,
            'POST',
            '/comments',
            { comment_text: 'Really tasty!' }
        );
    });

    it('returns the response from interactWithRecipe', async () => {
        const mockResponse = { success: true };
        interactWithRecipe.mockResolvedValue(mockResponse);

        const result = await addComment(1, 'Really tasty!');

        expect(result).toBe(mockResponse);
    });

    it('propagates errors from interactWithRecipe', async () => {
        const mockError = new Error('Failed to add comment');
        interactWithRecipe.mockRejectedValue(mockError);

        await expect(addComment(1, 'Really tasty!'))
            .rejects.toThrow('Failed to add comment');
    });

    it.each([
        [1, 'First comment'],
        [25, 'Another comment'],
        [100, 'A comment with special characters: !?@#']
    ])(
        'passes recipe ID %i and comment text correctly',
        async (recipe_id, comment_text) => {
            interactWithRecipe.mockResolvedValue({ success: true });

            await addComment(recipe_id, comment_text);

            expect(interactWithRecipe).toHaveBeenCalledWith(
                recipe_id,
                'POST',
                '/comments',
                { comment_text }
            );
        }
    );
});