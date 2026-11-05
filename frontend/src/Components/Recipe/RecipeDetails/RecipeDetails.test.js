import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import RecipeDetails from './RecipeDetails';

const mockRecipe = {
    title: 'Cheesy Chicken Wraps',
    nb_likes: 12,
    ingredients: [
        { ingredient_id: 1, name: 'Chicken breast' },
        { ingredient_id: 2, name: 'Cheddar cheese' },
        { ingredient_id: 3, name: 'Tortilla wraps' }
    ],
    steps: [
        { step_number: 1, instruction: 'Cook the chicken.' },
        { step_number: 2, instruction: 'Grate the cheese.' },
        { step_number: 3, instruction: 'Assemble the wraps.' }
    ]
};

describe('RecipeDetails', () => {
    it('displays the recipe title', () => {
        render(<RecipeDetails recipe={mockRecipe} />);

        expect(screen.getByRole('heading', { name: 'Cheesy Chicken Wraps' })).toBeInTheDocument();
    });

    it('displays the action buttons', () => {
        render(<RecipeDetails recipe={mockRecipe} />);

        expect(screen.getByRole('button', { name: 'edit' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'save' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'like (12)' })).toBeInTheDocument();
    });

    it('displays all ingredients', () => {
        render(<RecipeDetails recipe={mockRecipe} />);

        mockRecipe.ingredients.forEach((ingredient) => {
            expect(screen.getByText(ingredient.name)).toBeInTheDocument();
        });
    });

    it('displays all method steps', () => {
        render(<RecipeDetails recipe={mockRecipe} />);

        mockRecipe.steps.forEach((step) => {
            expect(screen.getByText(step.instruction)).toBeInTheDocument();
        });
    });

    it('displays an unchecked checkbox for each ingredient', () => {
        render(<RecipeDetails recipe={mockRecipe} />);

        const checkboxes = screen.getAllByRole('checkbox');

        expect(checkboxes).toHaveLength(mockRecipe.ingredients.length);

        checkboxes.forEach((checkbox) => {
            expect(checkbox).not.toBeChecked();
        });
    });
});