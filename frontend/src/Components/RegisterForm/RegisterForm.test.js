import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import RegisterForm from './RegisterForm';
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
        validatePassword: vi.fn(),
        validateMatch: vi.fn()
    }
}));

let mockRegister;
let mockOnSuccess;

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();

    mockRegister = vi.fn().mockResolvedValue({});
    mockOnSuccess = vi.fn();

    useAuthContext.mockReturnValue({
        register: mockRegister
    });

    // Default to valid credentials
    Validator.validateUsername.mockReturnValue(null);
    Validator.validatePassword.mockReturnValue(null);
    Validator.validateMatch.mockReturnValue(null);
});


// RENDERING

test('renders registration form', () => {
    render(<RegisterForm onSuccess={mockOnSuccess} />);

    expect(screen.getByPlaceholderText('Enter your username'))
        .toBeInTheDocument();

    expect(screen.getByPlaceholderText('Enter your password'))
        .toBeInTheDocument();

    expect(screen.getByPlaceholderText('Confirm Password'))
        .toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Sign Up' }))
        .toBeInTheDocument();
});


// VALIDATION

test('rejects invalid username', async () => {
    Validator.validateUsername.mockReturnValue('Invalid username');

    render(<RegisterForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
        target: { value: 'bad username' }
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'password123' }
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'password123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(await screen.findByText('Invalid username'))
        .toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects invalid password', async () => {
    Validator.validatePassword.mockReturnValue('Invalid password');

    render(<RegisterForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'bad' }
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'bad' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(await screen.findByText('Invalid password'))
        .toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects passwords that do not match', async () => {
    Validator.validateMatch.mockReturnValue("Please ensure required fields match");

    render(<RegisterForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'password123' }
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'differentpassword' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(await screen.findByText("Please ensure required fields match"))
        .toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});


// REGISTRATION

test('successfully registers and invokes onSuccess', async () => {
    render(<RegisterForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'password123' }
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'password123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith(
            'testuser',
            'password123'
        );

        expect(mockOnSuccess).toHaveBeenCalledOnce();
    });
});

test('displays error when registration fails', async () => {
    mockRegister.mockRejectedValue(new Error('Username already exists'));

    render(<RegisterForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'password123' }
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'password123' }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(await screen.findByText('Username already exists'))
        .toBeInTheDocument();

    expect(mockOnSuccess).not.toHaveBeenCalled();
});


// LOADING

test('disables registration button while registration is processing', async () => {
    let resolveRegistration;

    mockRegister.mockImplementation(() => new Promise(resolve => {
        resolveRegistration = resolve;
    }));

    render(<RegisterForm onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByPlaceholderText('Enter your username'), {
        target: { value: 'testuser' }
    });

    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
        target: { value: 'password123' }
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'password123' }
    });

    const button = screen.getByRole('button', { name: 'Sign Up' });

    fireEvent.click(button);

    await waitFor(() => {
        expect(button).toBeDisabled();
    });

    resolveRegistration({});

    await waitFor(() => {
        expect(button).not.toBeDisabled();
    });
});