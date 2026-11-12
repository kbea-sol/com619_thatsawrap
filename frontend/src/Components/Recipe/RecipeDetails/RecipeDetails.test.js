import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import RecipeDetails from './RecipeDetails';
import { MemoryRouter } from 'react-router-dom';

const mockRecipeResponse = {
    recipe: {
        title: 'Cheesy Chicken Wraps',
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
            {
                ingredient_id: 3,
                ingredient_name: 'Tortilla wraps',
                metric_quantity: 4,
                imperial_quantity: 4,
                metric_unit: '',
                imperial_unit: '',
            },
        ],
        steps: [
            { step_number: 1, instruction: 'Cook the chicken.' },
            { step_number: 2, instruction: 'Grate the cheese.' },
            { step_number: 3, instruction: 'Assemble the wraps.' },
        ],
    },
    is_owned_by_current_user: true,
    is_favourited_by_current_user: false,
    is_liked_by_current_user: false,
};

function renderRecipeDetails(unit_type = 'metric') {
    return render(
        <MemoryRouter>
            <RecipeDetails
                recipe_response={mockRecipeResponse}
                handleRecipeAction={vi.fn()}
                unit_type={unit_type}
            />
        </MemoryRouter>,
    );
}

describe('RecipeDetails', () => {
    it('displays the recipe title', () => {
        renderRecipeDetails();

        expect(
            screen.getByRole('heading', { name: 'Cheesy Chicken Wraps' }),
        ).toBeInTheDocument();
    });

    it('displays the action buttons', () => {
        renderRecipeDetails();

        expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Favourite' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Like (12)' })).toBeInTheDocument();
    });

    it('displays ingredients using metric units', () => {
        renderRecipeDetails('metric');

        expect(screen.getByText('200g Chicken breast')).toBeInTheDocument();
        expect(screen.getByText('100g Cheddar cheese')).toBeInTheDocument();
        expect(screen.getByText('4 Tortilla wraps')).toBeInTheDocument();
    });

    it('displays ingredients using imperial units', () => {
        renderRecipeDetails('imperial');

        expect(screen.getByText('7oz Chicken breast')).toBeInTheDocument();
        expect(screen.getByText('4oz Cheddar cheese')).toBeInTheDocument();
        expect(screen.getByText('4 Tortilla wraps')).toBeInTheDocument();
    });

    it('displays all method steps', () => {
        renderRecipeDetails();

        mockRecipeResponse.recipe.steps.forEach((step) => {
            expect(screen.getByText(step.instruction)).toBeInTheDocument();
        });
    });

    it('displays an unchecked checkbox for each ingredient', () => {
        renderRecipeDetails();

        const checkboxes = screen.getAllByRole('checkbox');

        expect(checkboxes).toHaveLength(
            mockRecipeResponse.recipe.ingredients.length,
        );

        checkboxes.forEach((checkbox) => {
            expect(checkbox).not.toBeChecked();
        });
    });

    it('displays the Ingredients and Method headings', () => {
        renderRecipeDetails();

        expect(
            screen.getByRole('heading', { name: 'Ingredients' }),
        ).toBeInTheDocument();

        expect(
            screen.getByRole('heading', { name: 'Method' }),
        ).toBeInTheDocument();
    });
});