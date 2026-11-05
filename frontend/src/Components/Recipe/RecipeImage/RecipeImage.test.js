import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import RecipeImage from './RecipeImage';

describe('RecipeImage', () => {
    it('displays the supplied image', () => {
        render(
            <RecipeImage
                imageBlob="data:image/jpeg;base64,abc123"
                title="Cheesy Chicken Wraps"
            />
        );

        const image = screen.getByRole('img', { name: 'Cheesy Chicken Wraps' });

        expect(image).toBeInTheDocument();
        expect(image).toHaveAttribute('src', 'data:image/jpeg;base64,abc123');
    });

    it('displays a placeholder when no image is supplied', () => {
        render(<RecipeImage imageBlob={null} title="Cheesy Chicken Wraps" />);

        expect(screen.getByText('No image available')).toBeInTheDocument();
        expect(screen.queryByRole('img')).not.toBeInTheDocument();
    });
});