import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import DisplayRecipe from './DisplayRecipe';

const mockRecipe = {
    title: 'Cheesy Chicken Wraps',
    image_blob: 'data:image/jpeg;base64,abc123',
    nb_likes: 12,
    ingredients: [
        { ingredient_id: 1, name: 'Chicken breast' },
        { ingredient_id: 2, name: 'Cheddar cheese' }
    ],
    steps: [
        { step_number: 1, instruction: 'Cook the chicken.' },
        { step_number: 2, instruction: 'Assemble the wraps.' }
    ],
    comments: [
        { comment_id: 1, account_id: 5, comment_text: 'Really tasty!' },
        { comment_id: 2, account_id: 8, comment_text: 'Easy to make!' }
    ]
};

describe('DisplayRecipe', () => {
    it('displays the recipe title', () => {
        render(<DisplayRecipe recipe={mockRecipe} />);

        expect(screen.getByRole('heading', {
            name: 'Cheesy Chicken Wraps'
        })).toBeInTheDocument();
    });

    it('displays the recipe image', () => {
        render(<DisplayRecipe recipe={mockRecipe} />);

        const image = screen.getByRole('img', {
            name: 'Cheesy Chicken Wraps'
        });

        expect(image).toBeInTheDocument();
        expect(image).toHaveAttribute('src', mockRecipe.image_blob);
    });

    it('displays the recipe ingredients and method', () => {
        render(<DisplayRecipe recipe={mockRecipe} />);

        mockRecipe.ingredients.forEach((ingredient) => {
            expect(screen.getByText(ingredient.name)).toBeInTheDocument();
        });

        mockRecipe.steps.forEach((step) => {
            expect(screen.getByText(step.instruction)).toBeInTheDocument();
        });
    });

    it('displays the recipe comments', () => {
        render(<DisplayRecipe recipe={mockRecipe} />);

        mockRecipe.comments.forEach((comment) => {
            expect(screen.getByText(comment.comment_text)).toBeInTheDocument();
        });
    });

    it('displays the comments section heading', () => {
        render(<DisplayRecipe recipe={mockRecipe} />);

        expect(screen.getByRole('heading', {
            name: 'Comments'
        })).toBeInTheDocument();
    });
});