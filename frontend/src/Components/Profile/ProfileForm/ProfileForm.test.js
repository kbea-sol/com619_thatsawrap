
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import ProfileForm from './ProfileForm';
import ProfileService from '../../../api/profile/ProfileService';
import Validator from '../../../validation/Validator';

// Mock ProfileService
vi.mock('../../../api/profile/ProfileService', () => ({
    default: {
        updateProfile: vi.fn(),
    },
}));

// Mock Validator
vi.mock('../../../validation/Validator', () => ({
    default: {
        validateUsername: vi.fn(),
        validateUnits: vi.fn(),
        validateTheme: vi.fn(),
    },
}));

let mockOnSuccess;
let mockOnError;
let mockOnAttempt;
let mockOnCancel;

const mockUser = {
    username: 'testuser',
    units: 'metric',
    dark_mode: false,
};

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();

    mockOnSuccess = vi.fn();
    mockOnError = vi.fn();
    mockOnAttempt = vi.fn();
    mockOnCancel = vi.fn();

    ProfileService.updateProfile.mockResolvedValue({
        ...mockUser,
        username: 'newuser',
    });

    // Default to valid fields
    Validator.validateUsername.mockReturnValue(null);
    Validator.validateUnits.mockReturnValue(null);
    Validator.validateTheme.mockReturnValue(null);
});

// Shared render helper
function renderProfileForm(user = mockUser) {
    return render(
        <ProfileForm
            user={user}
            onSuccess={mockOnSuccess}
            onError={mockOnError}
            onAttempt={mockOnAttempt}
            onCancel={mockOnCancel}
        />
    );
}

// Shared form submission helper
// Shared form submission helper
function fillAndSubmit({
    username = mockUser.username,
    units = mockUser.units,
    theme = mockUser.dark_mode ? 'dark' : 'light',
} = {}) {
    fireEvent.change(screen.getByPlaceholderText('username'), {
        target: { value: username },
    });

    const selects = screen.getAllByRole('combobox');

    fireEvent.change(selects[0], {
        target: { value: units },
    });

    fireEvent.change(selects[1], {
        target: { value: theme },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Update Details' }));
}

// RENDERING

test('renders profile form with current user details', () => {
    renderProfileForm();

    expect(screen.getByDisplayValue('testuser')).toBeInTheDocument();

    expect(screen.getAllByRole('combobox')[0]).toHaveValue('metric');
    expect(screen.getAllByRole('combobox')[1]).toHaveValue('light');

    expect(screen.getByRole('button', { name: 'Update Details' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
});

// SUBMISSION CALLBACKS

test('calls onAttempt when profile update is submitted', () => {
    renderProfileForm();

    fillAndSubmit({ username: 'newuser' });

    expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('calls onAttempt before validation', () => {
    Validator.validateUsername.mockReturnValue('Invalid username');

    renderProfileForm();

    fillAndSubmit({ username: 'bad username' });

    expect(mockOnAttempt).toHaveBeenCalledOnce();
    expect(mockOnError).toHaveBeenCalledWith('Invalid username');
});

// NO CHANGES

test('rejects submission when no changes have been made', () => {
    renderProfileForm();

    fillAndSubmit();

    expect(mockOnError).toHaveBeenCalledWith('No changes have been made.');
    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// VALIDATION

test('rejects invalid username', () => {
    Validator.validateUsername.mockReturnValue('Invalid username');

    renderProfileForm();

    fillAndSubmit({ username: 'bad username' });

    expect(mockOnError).toHaveBeenCalledWith('Invalid username');
    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
});

test('rejects invalid units', () => {
    Validator.validateUnits.mockReturnValue('Invalid unit selection.');

    renderProfileForm();

    fillAndSubmit({ units: 'invalid' });

    expect(mockOnError).toHaveBeenCalledWith('Invalid unit selection.');
    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
});

test('rejects invalid theme', () => {
    Validator.validateTheme.mockReturnValue('Invalid theme selection.');

    renderProfileForm();

    fillAndSubmit({ theme: 'dark' });

    expect(mockOnError).toHaveBeenCalledWith('Invalid theme selection.');
    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
});

// PATCH FIELD SELECTION

test('only sends changed username', async () => {
    renderProfileForm();

    fillAndSubmit({ username: 'newuser' });

    await waitFor(() => {
        expect(ProfileService.updateProfile).toHaveBeenCalledWith({
            username: 'newuser',
        });
    });
});

test('only sends changed units', async () => {
    renderProfileForm();

    fillAndSubmit({ units: 'imperial' });

    await waitFor(() => {
        expect(ProfileService.updateProfile).toHaveBeenCalledWith({
            units: 'imperial',
        });
    });
});

test('only sends changed theme', async () => {
    renderProfileForm();

    fillAndSubmit({ theme: 'dark' });

    await waitFor(() => {
        expect(ProfileService.updateProfile).toHaveBeenCalledWith({
            dark_mode: true,
        });
    });
});

test('sends multiple changed fields together', async () => {
    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
        units: 'imperial',
        theme: 'dark',
    });

    await waitFor(() => {
        expect(ProfileService.updateProfile).toHaveBeenCalledWith({
            username: 'newuser',
            units: 'imperial',
            dark_mode: true,
        });
    });
});

// PROFILE UPDATE

test('successfully updates profile and invokes onSuccess', async () => {
    const updatedUser = {
        username: 'newuser',
        units: 'imperial',
        dark_mode: true,
    };

    ProfileService.updateProfile.mockResolvedValue(updatedUser);

    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
        units: 'imperial',
        theme: 'dark',
    });

    await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledWith(updatedUser);
    });

    expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates profile update errors through onError', async () => {
    ProfileService.updateProfile.mockRejectedValue(
        new Error('Profile update failed')
    );

    renderProfileForm();

    fillAndSubmit({ username: 'newuser' });

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith('Profile update failed');
    });

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// CANCEL

test('calls onCancel when cancel button is clicked', () => {
    renderProfileForm();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(mockOnCancel).toHaveBeenCalledOnce();
});

// LOADING

test('disables update button while profile update is processing', async () => {
    let resolveUpdate;

    ProfileService.updateProfile.mockImplementation(
        () =>
            new Promise((resolve) => {
                resolveUpdate = resolve;
            })
    );

    renderProfileForm();

    fillAndSubmit({ username: 'newuser' });

    const button = screen.getByRole('button', { name: 'Update Details' });

    await waitFor(() => {
        expect(button).toBeDisabled();
    });

    await act(async () => {
        resolveUpdate({
            ...mockUser,
            username: 'newuser',
        });
    });

    await waitFor(() => {
        expect(button).not.toBeDisabled();
    });

    expect(mockOnSuccess).toHaveBeenCalledOnce();
});
