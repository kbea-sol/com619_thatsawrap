import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import LoginForm from './LoginForm';
import { useAuthContext } from '../../api/auth/AuthContext';
import Validator from '../../validation/Validator';

// Mock authentication context
vi.mock('../../api/auth/AuthContext', () => ({
    useAuthContext: vi.fn()
}));

// Mock validator
vi.mock('../../validation/Validator', () => ({
    default: {
        validateUsername: vi.fn(),
        validatePassword: vi.fn()
    }
}));

let mockLogin;
let mockOnSuccess;

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();

    mockLogin = vi.fn().mockResolvedValue({});
    mockOnSuccess = vi.fn();

    useAuthContext.mockReturnValue({
        login: mockLogin
    });

    // Default to valid credentials
    Validator.validateUsername.mockReturnValue(null);
    Validator.validatePassword.mockReturnValue(null);
});


// RENDERING

test('renders login form', () => {
    render(<LoginForm onSuccess={mockOnSuccess} />);

    expect(screen.getByPlaceholderText('Username')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
});


// VALIDATION

test('rejects invalid username', async () => {
    Validator.validateUsername.mockReturnValue('Invalid username');

    render(<LoginForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Username'), {
        target: { value: 'bad username' }
    });

    fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Invalid username')).toBeInTheDocument();

    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects invalid password', async () => {
    Validator.validatePassword.mockReturnValue('Invalid password');

    render(<LoginForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'bad' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Invalid password')).toBeInTheDocument();

    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});


// AUTHENTICATION

test('successfully logs in and invokes onSuccess', async () => {
    render(<LoginForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith('testuser', 'password123');
        expect(mockOnSuccess).toHaveBeenCalledOnce();
    });
});

test('displays error when authentication fails', async () => {
    mockLogin.mockRejectedValue(new Error('Invalid credentials'));

    render(<LoginForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();

    expect(mockOnSuccess).not.toHaveBeenCalled();
});


// LOADING

test('disables login button while authentication is processing', async () => {
    let resolveLogin;

    mockLogin.mockImplementation(() => new Promise(resolve => {
        resolveLogin = resolve;
    }));

    render(<LoginForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Password'), {
        target: { value: 'password123' }
    });

    const button = screen.getByRole('button', { name: 'Login' });

    fireEvent.click(button);

    await waitFor(() => {
        expect(button).toBeDisabled();
    });

    await act(async () => {
        resolveLogin({});
    });

    await waitFor(() => {
        expect(button).not.toBeDisabled();
    });
});
