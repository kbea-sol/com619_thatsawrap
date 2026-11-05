import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Comment from './Comment';

describe('Comment', () => {
    it.each([
        ['Aidan', 'Really tasty!'],
        ['Kathryn', 'Easy to make!'],
        ['John', 'Would recommend!']
    ])('displays comment from %s with text "%s"', (commenter, text) => {
        render(<Comment commenter={commenter} text={text} />);

        expect(screen.getByText(commenter)).toBeInTheDocument();
        expect(screen.getByText(text)).toBeInTheDocument();
    });

    it('displays Edit and Delete buttons', () => {
        render(<Comment commenter="Aidan Williams" text="Great recipe!" />);

        expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    });
});