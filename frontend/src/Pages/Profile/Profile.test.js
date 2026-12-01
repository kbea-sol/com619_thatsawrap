
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { test, expect, vi, beforeEach } from 'vitest';
import { useState } from 'react';

import Profile from './Profile';
import { useAuthContext } from '../../api/auth/AuthContext';
import { usePreferencesContext } from '../../api/pref/PreferenceContext';

// MOCK AUTH CONTEXT

vi.mock('../../api/auth/AuthContext', () => ({
    useAuthContext: vi.fn(),
}));

// MOCK PREFERENCES CONTEXT

vi.mock('../../api/pref/PreferenceContext', () => ({
    usePreferencesContext: vi.fn(),
}));

// MOCK PROFILE FORM

vi.mock('../../Components/Profile/ProfileForm/ProfileForm', () => ({
    default: ({ user, onSuccess, onCancel, onAttempt, onError }) => (
        <div>
            <p>Profile Form</p>
            <p>Editing: {user.username}</p>

            <button onClick={() => onSuccess(
                {
                    ...user,
                    username: 'updateduser',
                },
                {
                    darkMode: true,
                    metricUnits: false,
                }
            )}>
                Submit Profile
            </button>

            <button onClick={onCancel}>Cancel Profile</button>
            <button onClick={onAttempt}>Attempt Profile</button>

            <button onClick={() => onError('Profile error')}>
                Trigger Profile Error
            </button>
        </div>
    ),
}));

// MOCK PASSWORD FORM

vi.mock('../../Components/Profile/PasswordForm/PasswordForm', () => ({
    default: ({ onSuccess, onCancel, onAttempt, onError }) => (
        <div>
            <p>Password Form</p>

            <button onClick={onSuccess}>Submit Password</button>
            <button onClick={onCancel}>Cancel Password</button>
            <button onClick={onAttempt}>Attempt Password</button>

            <button onClick={() => onError('Password error')}>
                Trigger Password Error
            </button>
        </div>
    ),
}));

// MOCK PROFILE VIEW

vi.mock('../../Components/Profile/ProfileView/ProfileView', () => ({
    default: ({ user, onUpdateProfile, onUpdatePassword, onUpdateAvatar }) => (
        <div>
            <p>Profile View</p>
            <p>{user.username}</p>

            <button onClick={onUpdateProfile}>
                Go to Profile Form
            </button>

            <button onClick={onUpdatePassword}>
                Go to Password Form
            </button>

            <button onClick={onUpdateAvatar}>
                Go to Avatar Form
            </button>
        </div>
    ),
}));

// MOCK AVATAR FORM

vi.mock('../../Components/Profile/AvatarForm/AvatarForm', () => ({
    default: ({ user, onSuccess, onCancel, onAttempt, onError }) => (
        <div>
            <p>Avatar Form</p>
            <p>Editing: {user.username}</p>

            <button onClick={onSuccess}>Submit Avatar</button>
            <button onClick={onCancel}>Cancel Avatar</button>
            <button onClick={onAttempt}>Attempt Avatar</button>

            <button onClick={() => onError('Avatar error')}>
                Trigger Avatar Error
            </button>
        </div>
    ),
}));

// TEST AUTH STATE

let mockUser;
let mockLoading;
let mockUpdateUser;
let mockUpdatePreferences;

// Stateful mock component for testing AuthContext updates
function MockAuthProvider({ children }) {
    const [user, setUser] = useState(mockUser);

    mockUpdateUser = setUser;

    return children(user);
}

// Shared render helper
function renderProfile() {
    return render(
        <MemoryRouter>
            <MockAuthProvider>
                {(user) => (
                    <ProfileWithUser user={user} />
                )}
            </MockAuthProvider>
        </MemoryRouter>
    );
}

// Wrapper supplying mocked contexts
function ProfileWithUser({ user }) {
    useAuthContext.mockReturnValue({
        user,
        loading: mockLoading,
        updateUser: mockUpdateUser,
    });

    usePreferencesContext.mockReturnValue({
        darkMode: false,
        metricUnits: true,
        updatePreferences: mockUpdatePreferences,
    });

    return <Profile />;
}

// TEST NAVIGATION

function TestNavigation() {
    const navigate = useNavigate();

    return (
        <button onClick={() => navigate('/profile')}>
            Navigate to Profile
        </button>
    );
}

// RESET BEFORE EACH TEST

beforeEach(() => {
    vi.clearAllMocks();

    mockUser = {
        username: 'testuser',
        units: 'metric',
        dark_mode: false,
    };

    mockLoading = false;
    mockUpdatePreferences = vi.fn();
});

// RENDERING

test('displays loading message while authentication is loading', () => {
    mockLoading = true;
    mockUser = null;

    renderProfile();

    expect(screen.getByText('Loading...')).toBeInTheDocument();
});

test('displays error message when no user is available', () => {
    mockUser = null;

    renderProfile();

    expect(screen.getByText('Unable to load profile')).toBeInTheDocument();
});

test('renders profile view by default', () => {
    renderProfile();

    expect(screen.getByRole('heading', { name: 'My Profile' })).toBeInTheDocument();
    expect(screen.getByText('Profile View')).toBeInTheDocument();
    expect(screen.getByText('testuser')).toBeInTheDocument();
});

// NAVIGATION

test('navigates to profile form', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    expect(screen.getByText('Profile Form')).toBeInTheDocument();
    expect(screen.queryByText('Profile View')).not.toBeInTheDocument();
});

test('navigates to password form', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Password Form'
    }));

    expect(screen.getByText('Password Form')).toBeInTheDocument();
    expect(screen.queryByText('Profile View')).not.toBeInTheDocument();
});

test('navigates to avatar section', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Avatar Form'
    }));

    expect(screen.getByText('Avatar Form')).toBeInTheDocument();
});

// PROFILE UPDATE

test('passes current user to ProfileForm', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    expect(screen.getByText('Editing: testuser')).toBeInTheDocument();
});

test('updates AuthContext and returns to profile view after successful profile update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Profile'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
    expect(screen.getByText('updateduser')).toBeInTheDocument();
});

test('updates preferences after successful profile update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Profile'
    }));

    expect(mockUpdatePreferences).toHaveBeenCalledWith({
        darkMode: true,
        metricUnits: false,
    });
});

// PASSWORD UPDATE

test('returns to profile view after successful password update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Password Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Password'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
});

// AVATAR UPDATE

test('returns to profile view after successful avatar update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Avatar Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Avatar'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
});

test('passes current user to AvatarForm', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Avatar Form'
    }));

    expect(screen.getByText('Editing: testuser')).toBeInTheDocument();
});

// CANCELLATION

test('returns to profile view when profile form is cancelled', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Cancel Profile'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
});

test('returns to profile view when password form is cancelled', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Password Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Cancel Password'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
});

test('returns to profile view when avatar form is cancelled', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Avatar Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Cancel Avatar'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
});

// ERROR HANDLING

test('displays profile errors', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Profile Error'
    }));

    expect(screen.getByText('Profile error')).toBeInTheDocument();
});

test('displays password errors', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Password Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Password Error'
    }));

    expect(screen.getByText('Password error')).toBeInTheDocument();
});

test('displays avatar errors', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Avatar Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Avatar Error'
    }));

    expect(screen.getByText('Avatar error')).toBeInTheDocument();
});

// ERROR CLEARING

test('clears errors when a new attempt starts', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Profile Error'
    }));

    expect(screen.getByText('Profile error')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {
        name: 'Attempt Profile'
    }));

    expect(screen.queryByText('Profile error')).not.toBeInTheDocument();
});

test('clears errors when cancelling a form', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Profile Error'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Cancel Profile'
    }));

    expect(screen.queryByText('Profile error')).not.toBeInTheDocument();
});

test('clears errors after successful profile update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Profile Error'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Profile'
    }));

    expect(screen.queryByText('Profile error')).not.toBeInTheDocument();
});

test('clears errors after successful password update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Password Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Password Error'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Password'
    }));

    expect(screen.queryByText('Password error')).not.toBeInTheDocument();
});

test('clears errors after successful avatar update', () => {
    renderProfile();

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Avatar Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Avatar Error'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Submit Avatar'
    }));

    expect(screen.queryByText('Avatar error')).not.toBeInTheDocument();
});

// ROUTE CHANGES

test('resets to profile view and clears errors when route changes', () => {
    render(
        <MemoryRouter initialEntries={['/profile/edit']}>
            <MockAuthProvider>
                {(user) => <ProfileWithUser user={user} />}
            </MockAuthProvider>
            <TestNavigation />
        </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', {
        name: 'Go to Profile Form'
    }));

    fireEvent.click(screen.getByRole('button', {
        name: 'Trigger Profile Error'
    }));

    expect(screen.getByText('Profile error')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', {
        name: 'Navigate to Profile'
    }));

    expect(screen.getByText('Profile View')).toBeInTheDocument();
    expect(screen.queryByText('Profile error')).not.toBeInTheDocument();
});
