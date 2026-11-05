
import { render, screen, fireEvent } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import Login from './Login';
import { useNavigate } from 'react-router-dom';

// Mock navigation
const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: vi.fn()
}));

// Mock LoginForm
vi.mock('../../Components/LoginForm/LoginForm', () => ({
    default: ({ onSuccess }) => (
        <button onClick={onSuccess}>Test Login Success</button>
    )
}));

beforeEach(() => {
    vi.clearAllMocks();
    useNavigate.mockReturnValue(mockNavigate);
});


// RENDERING

test('renders login page heading', () => {
    render(<Login />);

    expect(screen.getByRole('heading', {
        name: 'Welcome back'
    })).toBeInTheDocument();
});

test('renders login form', () => {
    render(<Login />);

    expect(screen.getByRole('button', {
        name: 'Test Login Success'
    })).toBeInTheDocument();
});


// NAVIGATION

test('navigates home after successful login', () => {
    render(<Login />);

    fireEvent.click(screen.getByRole('button', {
        name: 'Test Login Success'
    }));

    expect(mockNavigate).toHaveBeenCalledWith('/');
    expect(mockNavigate).toHaveBeenCalledOnce();
});
