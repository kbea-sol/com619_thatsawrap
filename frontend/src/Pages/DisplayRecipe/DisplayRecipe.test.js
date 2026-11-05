
import { render, screen } from '@testing-library/react';
import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    vi
} from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import DisplayRecipe from './DisplayRecipe';
import {
    setStubHandler,
    resetStubHandler
} from '../../api/stubApi';

const mockRecipe = {
    title: 'Cheesy Chicken Wraps',
    image_blob: 'base64,abc123',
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

function renderDisplayRecipe() {
    return render(
        <MemoryRouter initialEntries={['/recipe/1']}>
            <Routes>
                <Route
                    path="/recipe/:recipe_id"
                    element={<DisplayRecipe />}
                />
            </Routes>
        </MemoryRouter>
    );
}

describe('DisplayRecipe', () => {

    beforeEach(() => {
        vi.stubEnv('VITE_USE_STUB_BACKEND', 'true');
        
        setStubHandler(async (path) => {
            if (path === '/api/recipes/1') {
                return mockRecipe;
            }

            throw new Error(`Unexpected API request: ${path}`);
        });
    });

    afterEach(() => {
        resetStubHandler();
    });

    it('displays the recipe title', async () => {
        renderDisplayRecipe();

        expect(await screen.findByRole('heading', {
            name: 'Cheesy Chicken Wraps'
        })).toBeInTheDocument();
    });

    it('displays the recipe image', async () => {
        renderDisplayRecipe();

        const image = await screen.findByRole('img', {
            name: 'Cheesy Chicken Wraps'
        });

        expect(image).toHaveAttribute('src', 'data:image/jpeg;base64,'+mockRecipe.image_blob);
    });

    it('displays the recipe ingredients and method', async () => {
        renderDisplayRecipe();

        for (const ingredient of mockRecipe.ingredients) {
            expect(await screen.findByText(ingredient.name))
                .toBeInTheDocument();
        }

        for (const step of mockRecipe.steps) {
            expect(await screen.findByText(step.instruction))
                .toBeInTheDocument();
        }
    });

    it('displays the recipe comments', async () => {
        renderDisplayRecipe();

        for (const comment of mockRecipe.comments) {
            expect(await screen.findByText(comment.comment_text))
                .toBeInTheDocument();
        }
    });

    it('displays the comments section heading', async () => {
        renderDisplayRecipe();

        expect(await screen.findByRole('heading', {
            name: 'Comments'
        })).toBeInTheDocument();
    });
});
