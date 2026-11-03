
import { render, screen } from '@testing-library/react';
import { test, expect } from 'vitest';

import Home from './Home';

test('renders welcome heading', () => {
    render(<Home />);

    expect(screen.getByRole('heading', {
        name: 'Hello, world!'
    })).toBeInTheDocument();
});

test('renders welcome message', () => {
    render(<Home />);

    expect(screen.getByText("Welcome to That's a Wrap!"))
        .toBeInTheDocument();
});
