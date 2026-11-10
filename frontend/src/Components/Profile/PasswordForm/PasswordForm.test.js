
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import PasswordForm from './PasswordForm';
import ProfileService from '../../../api/profile/ProfileService';
import Validator from '../../../validation/Validator';

// Mock ProfileService
vi.mock('../../../api/profile/ProfileService', () => ({
    default: {
        updatePassword: vi.fn(),
    },
}));

// Mock Validator
vi.mock('../../../validation/Validator', () => ({
    default: {
        validateMatch: vi.fn(),
        validatePassword: vi.fn(),
    },
}));

let mockOnSuccess;
let mockOnError;
let mockOnAttempt;
let mockOnCancel;

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();

    mockOnSuccess = vi.fn();
    mockOnError = vi.fn();
    mockOnAttempt = vi.fn();
    mockOnCancel = vi.fn();

    ProfileService.updatePassword.mockResolvedValue({
        detail: 'Password updated successfully',
    });

    // Default to valid passwords
    Validator.validateMatch.mockReturnValue(null);
    Validator.validatePassword.mockReturnValue(null);
});

// Shared render helper
function renderPasswordForm() {
    return render(
        <PasswordForm
            onSuccess={mockOnSuccess}
            onError={mockOnError}
            onAttempt={mockOnAttempt}
            onCancel={mockOnCancel}
        />
    );
}

// Shared form submission helper
function fillAndSubmit({
    currentPassword = 'oldpassword123',
    password = 'newpassword123',
    confirmPassword = 'newpassword123',
} = {}) {
    fireEvent.change(screen.getByPlaceholderText('Current Password'), {
        target: { value: currentPassword },
    });

    fireEvent.change(screen.getByPlaceholderText('New Password'), {
        target: { value: password },
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: confirmPassword },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
}

// RENDERING

test('renders password form', () => {
    renderPasswordForm();

    expect(screen.getByPlaceholderText('Current Password')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('New Password')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Confirm Password')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Update Password' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
});

// SUBMISSION CALLBACKS

test('calls onAttempt when password update is submitted', () => {
    renderPasswordForm();

    fillAndSubmit();

    expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('calls onAttempt before validation', () => {
    Validator.validatePassword.mockReturnValue('Invalid password');

    renderPasswordForm();

    fillAndSubmit({ password: 'bad' });

    expect(mockOnAttempt).toHaveBeenCalledOnce();
    expect(mockOnError).toHaveBeenCalledWith('Invalid password');
});

// VALIDATION

test('rejects an empty current password', () => {
    renderPasswordForm();

    fillAndSubmit({ currentPassword: '' });

    expect(mockOnError).toHaveBeenCalledWith('Current password is required');
    expect(ProfileService.updatePassword).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});

test('rejects a new password matching the current password', () => {
    renderPasswordForm();

    fillAndSubmit({
        currentPassword: 'password123',
        password: 'password123',
        confirmPassword: 'password123',
    });

    expect(mockOnError).toHaveBeenCalledWith(
        'New password matches existing password'
    );

    expect(ProfileService.updatePassword).not.toHaveBeenCalled();
});

test('rejects non-matching passwords', () => {
    Validator.validateMatch.mockReturnValue('Please ensure required fields match');

    renderPasswordForm();

    fillAndSubmit({
        password: 'newpassword123',
        confirmPassword: 'differentpassword123',
    });

    expect(mockOnError).toHaveBeenCalledWith(
        'Please ensure required fields match'
    );

    expect(ProfileService.updatePassword).not.toHaveBeenCalled();
});

test('rejects an invalid new password', () => {
    Validator.validatePassword.mockReturnValue('Invalid password');

    renderPasswordForm();

    fillAndSubmit({ password: 'bad' });

    expect(mockOnError).toHaveBeenCalledWith('Invalid password');
    expect(ProfileService.updatePassword).not.toHaveBeenCalled();
});

// PASSWORD UPDATE

test('successfully updates password and invokes onSuccess', async () => {
    renderPasswordForm();

    fillAndSubmit();

    await waitFor(() => {
        expect(ProfileService.updatePassword).toHaveBeenCalledWith({
            current_password: 'oldpassword123',
            new_password: 'newpassword123',
        });

        expect(mockOnSuccess).toHaveBeenCalledOnce();
    });

    expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates password update errors through onError', async () => {
    ProfileService.updatePassword.mockRejectedValue(
        new Error('Incorrect current password')
    );

    renderPasswordForm();

    fillAndSubmit();

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith('Incorrect current password');
    });

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// CANCEL

test('calls onCancel when cancel button is clicked', () => {
    renderPasswordForm();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(mockOnCancel).toHaveBeenCalledOnce();
});

// LOADING

test('disables update button while password update is processing', async () => {
    let resolveUpdate;

    ProfileService.updatePassword.mockImplementation(
        () =>
            new Promise((resolve) => {
                resolveUpdate = resolve;
            })
    );

    renderPasswordForm();

    fillAndSubmit();

    const button = screen.getByRole('button', { name: 'Update Password' });

    await waitFor(() => {
        expect(button).toBeDisabled();
    });

    await act(async () => {
        resolveUpdate({ detail: 'Password updated successfully' });
    });

    await waitFor(() => {
        expect(button).not.toBeDisabled();
    });

    expect(mockOnSuccess).toHaveBeenCalledOnce();
});

// DEFAULT CALLBACKS

test('renders and operates without optional callbacks', async () => {
    render(<PasswordForm />);

    fireEvent.change(screen.getByPlaceholderText('Current Password'), {
        target: { value: 'oldpassword123' },
    });

    fireEvent.change(screen.getByPlaceholderText('New Password'), {
        target: { value: 'newpassword123' },
    });

    fireEvent.change(screen.getByPlaceholderText('Confirm Password'), {
        target: { value: 'newpassword123' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));

    await waitFor(() => {
        expect(ProfileService.updatePassword).toHaveBeenCalledOnce();
    });
});

test('handles validation errors without an onError callback', () => {
    render(<PasswordForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));

    expect(ProfileService.updatePassword).not.toHaveBeenCalled();
});

test('handles cancellation without an onCancel callback', () => {
    render(<PasswordForm />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
});
