
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import ProfileForm from './ProfileForm';
import ProfileService from '../../../api/profile/ProfileService';
import PreferencesService from '../../../api/pref/PreferencesService';
import Validator from '../../../validation/Validator';

// MOCK PROFILE SERVICE

vi.mock('../../../api/profile/ProfileService', () => ({
    default: {
        updateProfile: vi.fn(),
    },
}));

// MOCK PREFERENCES SERVICE

vi.mock('../../../api/pref/PreferencesService', () => ({
    default: {
        updatePreferences: vi.fn(),
    },
}));

// MOCK VALIDATOR

vi.mock('../../../validation/Validator', () => ({
    default: {
        validateUsername: vi.fn(),
        validateUnits: vi.fn(),
        validateTheme: vi.fn(),
    },
}));

// MOCK CALLBACKS

let mockOnSuccess;
let mockOnError;
let mockOnAttempt;
let mockOnCancel;

// MOCK USER

let mockUser;
let mockDarkMode;
let mockMetricUnits;

// RESET MOCKS BEFORE EACH TEST

beforeEach(() => {
    vi.clearAllMocks();

    mockUser = {
        user_id: 1,
        username: 'testuser',
    };

    mockDarkMode = false;
    mockMetricUnits = true;

    mockOnSuccess = vi.fn();
    mockOnError = vi.fn();
    mockOnAttempt = vi.fn();
    mockOnCancel = vi.fn();

    ProfileService.updateProfile.mockResolvedValue({
        ...mockUser,
        username: 'newuser',
    });

    PreferencesService.updatePreferences.mockResolvedValue({
        units: 'imperial',
        dark_mode: true,
    });

    // Default to valid fields

    Validator.validateUsername.mockReturnValue(null);
    Validator.validateUnits.mockReturnValue(null);
    Validator.validateTheme.mockReturnValue(null);
});

// SHARED RENDER HELPER

function renderProfileForm(user = mockUser, props = {}) {
    return render(
        <ProfileForm
            user={user}
            darkMode={mockDarkMode}
            metricUnits={mockMetricUnits}
            onSuccess={mockOnSuccess}
            onError={mockOnError}
            onAttempt={mockOnAttempt}
            onCancel={mockOnCancel}
            {...props}
        />
    );
}

// SHARED FORM SUBMISSION HELPER

function fillAndSubmit({
    username = mockUser.username,
    units = mockMetricUnits ? 'metric' : 'imperial',
    theme = mockDarkMode ? 'dark' : 'light',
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

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Details',
        })
    );
}

// RENDERING

test('renders profile form with current user details', () => {
    renderProfileForm();

    expect(screen.getByDisplayValue('testuser')).toBeInTheDocument();

    expect(screen.getAllByRole('combobox')[0]).toHaveValue('metric');
    expect(screen.getAllByRole('combobox')[1]).toHaveValue('light');

    expect(screen.getByRole('button', {
        name: 'Update Details',
    })).toBeInTheDocument();

    expect(screen.getByRole('button', {
        name: 'Cancel',
    })).toBeInTheDocument();
});

test('renders Imperial when metricUnits is false', () => {
    mockMetricUnits = false;

    renderProfileForm();

    expect(screen.getAllByRole('combobox')[0]).toHaveValue('imperial');
});

test('renders Dark Mode when darkMode is true', () => {
    mockDarkMode = true;

    renderProfileForm();

    expect(screen.getAllByRole('combobox')[1]).toHaveValue('dark');
});

// SUBMISSION CALLBACKS

test('calls onAttempt when profile update is submitted', () => {
    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
    });

    expect(mockOnAttempt).toHaveBeenCalledOnce();
});

test('calls onAttempt before validation', () => {
    Validator.validateUsername.mockReturnValue('Invalid username');

    renderProfileForm();

    fillAndSubmit({
        username: 'bad username',
    });

    expect(mockOnAttempt).toHaveBeenCalledOnce();

    expect(mockOnError).toHaveBeenCalledWith('Invalid username');
});

// NO CHANGES

test('rejects submission when no changes have been made', () => {
    renderProfileForm();

    fillAndSubmit();

    expect(mockOnError).toHaveBeenCalledWith(
        'No changes have been made.'
    );

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
    expect(PreferencesService.updatePreferences).not.toHaveBeenCalled();

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// VALIDATION

test('rejects invalid username', () => {
    Validator.validateUsername.mockReturnValue('Invalid username');

    renderProfileForm();

    fillAndSubmit({
        username: 'bad username',
    });

    expect(mockOnError).toHaveBeenCalledWith('Invalid username');

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
    expect(PreferencesService.updatePreferences).not.toHaveBeenCalled();
});

test('rejects invalid units', () => {
    Validator.validateUnits.mockReturnValue(
        'Invalid unit selection.'
    );

    renderProfileForm();

    fillAndSubmit({
        units: 'invalid',
    });

    expect(mockOnError).toHaveBeenCalledWith(
        'Invalid unit selection.'
    );

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
    expect(PreferencesService.updatePreferences).not.toHaveBeenCalled();
});

test('rejects invalid theme', () => {
    Validator.validateTheme.mockReturnValue(
        'Invalid theme selection.'
    );

    renderProfileForm();

    fillAndSubmit({
        theme: 'dark',
    });

    expect(mockOnError).toHaveBeenCalledWith(
        'Invalid theme selection.'
    );

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
    expect(PreferencesService.updatePreferences).not.toHaveBeenCalled();
});

// PATCH FIELD SELECTION

test('only sends changed username to ProfileService', async () => {
    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
    });

    await waitFor(() => {
        expect(ProfileService.updateProfile).toHaveBeenCalledWith({
            username: 'newuser',
        });
    });

    expect(PreferencesService.updatePreferences).not.toHaveBeenCalled();
});

test('only sends changed units to PreferencesService', async () => {
    renderProfileForm();

    fillAndSubmit({
        units: 'imperial',
    });

    await waitFor(() => {
        expect(PreferencesService.updatePreferences).toHaveBeenCalledWith({
            units: 'imperial',
        });
    });

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
});

test('only sends changed theme to PreferencesService', async () => {
    renderProfileForm();

    fillAndSubmit({
        theme: 'dark',
    });

    await waitFor(() => {
        expect(PreferencesService.updatePreferences).toHaveBeenCalledWith({
            dark_mode: true,
        });
    });

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
});

test('sends multiple changed preferences together', async () => {
    renderProfileForm();

    fillAndSubmit({
        units: 'imperial',
        theme: 'dark',
    });

    await waitFor(() => {
        expect(PreferencesService.updatePreferences).toHaveBeenCalledWith({
            units: 'imperial',
            dark_mode: true,
        });
    });

    expect(ProfileService.updateProfile).not.toHaveBeenCalled();
});

test('sends username and preferences to separate services', async () => {
    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
        units: 'imperial',
        theme: 'dark',
    });

    await waitFor(() => {
        expect(ProfileService.updateProfile).toHaveBeenCalledWith({
            username: 'newuser',
        });

        expect(PreferencesService.updatePreferences).toHaveBeenCalledWith({
            units: 'imperial',
            dark_mode: true,
        });
    });
});

// PROFILE UPDATE

test('successfully updates username and invokes onSuccess', async () => {
    const updatedUser = {
        ...mockUser,
        username: 'newuser',
    };

    ProfileService.updateProfile.mockResolvedValue(updatedUser);

    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
    });

    await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledWith(
            updatedUser,
            null
        );
    });

    expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates profile update errors through onError', async () => {
    ProfileService.updateProfile.mockRejectedValue(
        new Error('Profile update failed')
    );

    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
    });

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith(
            'Profile update failed'
        );
    });

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// PREFERENCES UPDATE

test('successfully updates preferences and invokes onSuccess', async () => {
    const updatedPreferences = {
        units: 'imperial',
        dark_mode: true,
    };

    PreferencesService.updatePreferences.mockResolvedValue(
        updatedPreferences
    );

    renderProfileForm();

    fillAndSubmit({
        units: 'imperial',
        theme: 'dark',
    });

    await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledWith(
            mockUser,
            updatedPreferences
        );
    });

    expect(mockOnError).not.toHaveBeenCalled();
});

test('propagates preference update errors through onError', async () => {
    PreferencesService.updatePreferences.mockRejectedValue(
        new Error('Preference update failed')
    );

    renderProfileForm();

    fillAndSubmit({
        units: 'imperial',
    });

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith(
            'Preference update failed'
        );
    });

    expect(mockOnSuccess).not.toHaveBeenCalled();
});

// COMBINED UPDATE

test('successfully updates both profile and preferences', async () => {
    const updatedUser = {
        ...mockUser,
        username: 'newuser',
    };

    const updatedPreferences = {
        units: 'imperial',
        dark_mode: true,
    };

    ProfileService.updateProfile.mockResolvedValue(updatedUser);

    PreferencesService.updatePreferences.mockResolvedValue(
        updatedPreferences
    );

    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
        units: 'imperial',
        theme: 'dark',
    });

    await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledWith(
            updatedUser,
            updatedPreferences
        );
    });

    expect(ProfileService.updateProfile).toHaveBeenCalledOnce();
    expect(PreferencesService.updatePreferences).toHaveBeenCalledOnce();

    expect(mockOnError).not.toHaveBeenCalled();
});

// CANCEL

test('calls onCancel when cancel button is clicked', () => {
    renderProfileForm();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Cancel',
        })
    );

    expect(mockOnCancel).toHaveBeenCalledOnce();
});

// LOADING

test('disables update button while profile update is processing', async () => {
    let resolveUpdate;

    ProfileService.updateProfile.mockImplementation(
        () => new Promise((resolve) => {
            resolveUpdate = resolve;
        })
    );

    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
    });

    const button = screen.getByRole('button', {
        name: 'Update Details',
    });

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

test('disables update button while preference update is processing', async () => {
    let resolveUpdate;

    PreferencesService.updatePreferences.mockImplementation(
        () => new Promise((resolve) => {
            resolveUpdate = resolve;
        })
    );

    renderProfileForm();

    fillAndSubmit({
        units: 'imperial',
    });

    const button = screen.getByRole('button', {
        name: 'Update Details',
    });

    await waitFor(() => {
        expect(button).toBeDisabled();
    });

    await act(async () => {
        resolveUpdate({
            units: 'imperial',
            dark_mode: false,
        });
    });

    await waitFor(() => {
        expect(button).not.toBeDisabled();
    });

    expect(mockOnSuccess).toHaveBeenCalledOnce();
});

test('re-enables update button after an error', async () => {
    ProfileService.updateProfile.mockRejectedValue(
        new Error('Update failed')
    );

    renderProfileForm();

    fillAndSubmit({
        username: 'newuser',
    });

    const button = screen.getByRole('button', {
        name: 'Update Details',
    });

    await waitFor(() => {
        expect(mockOnError).toHaveBeenCalledWith('Update failed');
        expect(button).not.toBeDisabled();
    });
});
