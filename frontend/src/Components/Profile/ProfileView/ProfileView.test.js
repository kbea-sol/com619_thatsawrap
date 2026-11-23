
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { test, expect, vi, beforeEach, afterEach } from 'vitest';

import ProfileView from './ProfileView';
import ProfileService from '../../../api/profile/ProfileService';

// MOCK VARIABLES

let mockOnUpdateProfile;
let mockOnUpdatePassword;
let mockOnUpdateAvatar;

let mockUser;
let mockDarkMode;
let mockMetricUnits;

// MOCK PROFILE SERVICE

vi.mock('../../../api/profile/ProfileService', () => ({
    default: {
        getAvatar: vi.fn(),
    },
}));

// RESET MOCKS BEFORE EACH TEST

beforeEach(() => {
    vi.clearAllMocks();

    mockUser = {
        user_id: 1,
        username: 'testuser',
        units: 'metric',
        dark_mode: false,
    };

    mockDarkMode = false;
    mockMetricUnits = true;

    mockOnUpdateProfile = vi.fn();
    mockOnUpdatePassword = vi.fn();
    mockOnUpdateAvatar = vi.fn();

    ProfileService.getAvatar.mockRejectedValue(
        new Error('No avatar')
    );
});

// CLEANUP

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

// SHARED RENDER HELPER

function renderProfileView(user = mockUser, props = {}) {
    return render(
        <ProfileView
            user={user}
            darkMode={mockDarkMode}
            metricUnits={mockMetricUnits}
            onUpdateProfile={mockOnUpdateProfile}
            onUpdatePassword={mockOnUpdatePassword}
            onUpdateAvatar={mockOnUpdateAvatar}
            {...props}
        />
    );
}

// RENDERING

test('renders profile information', () => {
    renderProfileView();

    expect(screen.getByText('Username: testuser')).toBeInTheDocument();
    expect(screen.getByText('Unit: Metric')).toBeInTheDocument();
    expect(screen.getByText('Theme: Light Mode')).toBeInTheDocument();
});

test('renders Dark Mode when darkMode is true', () => {
    mockDarkMode = true;

    renderProfileView();

    expect(screen.getByText('Theme: Dark Mode')).toBeInTheDocument();
});

test('renders Light Mode when darkMode is false', () => {
    mockDarkMode = false;

    renderProfileView();

    expect(screen.getByText('Theme: Light Mode')).toBeInTheDocument();
});

test('renders Metric when metricUnits is true', () => {
    mockMetricUnits = true;

    renderProfileView();

    expect(screen.getByText('Unit: Metric')).toBeInTheDocument();
});

test('renders Imperial when metricUnits is false', () => {
    mockMetricUnits = false;

    renderProfileView();

    expect(screen.getByText('Unit: Imperial')).toBeInTheDocument();
});

test('renders username from current user', () => {
    mockUser.username = 'anotheruser';

    renderProfileView();

    expect(screen.getByText('Username: anotheruser')).toBeInTheDocument();
});

test('renders nothing when user is null', () => {
    const { container } = renderProfileView(null);

    expect(container.firstChild).toBeNull();
});

// AVATAR LOADING

test('renders loading message while avatar is loading', () => {
    ProfileService.getAvatar.mockReturnValue(
        new Promise(() => {})
    );

    renderProfileView();

    expect(screen.getByText('Loading...')).toBeInTheDocument();
});

test('requests avatar using current user ID', async () => {
    renderProfileView();

    await waitFor(() => {
        expect(ProfileService.getAvatar).toHaveBeenCalledWith(1);
    });
});

test('renders profile picture when avatar loads successfully', async () => {
    const mockBlob = new Blob(['avatar'], {
        type: 'image/png',
    });

    const mockUrl = 'blob:http://localhost/test-avatar';

    vi.spyOn(URL, 'createObjectURL').mockReturnValue(mockUrl);

    ProfileService.getAvatar.mockResolvedValue(mockBlob);

    renderProfileView();

    const avatar = await screen.findByRole('img', {
        name: 'Profile',
    });

    expect(avatar).toBeInTheDocument();
    expect(avatar).toHaveAttribute('src', mockUrl);
});

test('renders profile picture placeholder when no avatar is available', async () => {
    renderProfileView();

    expect(
        await screen.findByText('Profile Picture')
    ).toBeInTheDocument();
});

test('renders profile picture placeholder when avatar request fails', async () => {
    ProfileService.getAvatar.mockRejectedValue(
        new Error('Avatar not found')
    );

    renderProfileView();

    expect(
        await screen.findByText('Profile Picture')
    ).toBeInTheDocument();
});

test('does not request avatar when user is null', () => {
    renderProfileView(null);

    expect(ProfileService.getAvatar).not.toHaveBeenCalled();
});

// AVATAR URL MANAGEMENT

test('creates an object URL when avatar loads successfully', async () => {
    const mockBlob = new Blob(['avatar'], {
        type: 'image/png',
    });

    const mockUrl = 'blob:http://localhost/test-avatar';

    const createObjectURL = vi
        .spyOn(URL, 'createObjectURL')
        .mockReturnValue(mockUrl);

    ProfileService.getAvatar.mockResolvedValue(mockBlob);

    renderProfileView();

    await screen.findByRole('img', {
        name: 'Profile',
    });

    expect(createObjectURL).toHaveBeenCalledWith(mockBlob);
});

test('revokes avatar object URL when component unmounts', async () => {
    const mockBlob = new Blob(['avatar'], {
        type: 'image/png',
    });

    const mockUrl = 'blob:http://localhost/test-avatar';

    const createObjectURL = vi
        .spyOn(URL, 'createObjectURL')
        .mockReturnValue(mockUrl);

    const revokeObjectURL = vi
        .spyOn(URL, 'revokeObjectURL')
        .mockImplementation(() => {});

    ProfileService.getAvatar.mockResolvedValue(mockBlob);

    const { unmount } = renderProfileView();

    await screen.findByRole('img', {
        name: 'Profile',
    });

    expect(createObjectURL).toHaveBeenCalledWith(mockBlob);

    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith(mockUrl);
});

// BUTTON RENDERING

test('renders all action buttons', () => {
    renderProfileView();

    expect(screen.getByRole('button', {
        name: 'Update Avatar',
    })).toBeInTheDocument();

    expect(screen.getByRole('button', {
        name: 'Update Profile Information',
    })).toBeInTheDocument();

    expect(screen.getByRole('button', {
        name: 'Update Password',
    })).toBeInTheDocument();
});

// NAVIGATION CALLBACKS

test('calls onUpdateAvatar when avatar button is clicked', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Avatar',
        })
    );

    expect(mockOnUpdateAvatar).toHaveBeenCalledOnce();
});

test('calls onUpdateProfile when profile button is clicked', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Profile Information',
        })
    );

    expect(mockOnUpdateProfile).toHaveBeenCalledOnce();
});

test('calls onUpdatePassword when password button is clicked', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Password',
        })
    );

    expect(mockOnUpdatePassword).toHaveBeenCalledOnce();
});

// CALLBACK ISOLATION

test('clicking avatar does not trigger other callbacks', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Avatar',
        })
    );

    expect(mockOnUpdateAvatar).toHaveBeenCalledOnce();
    expect(mockOnUpdateProfile).not.toHaveBeenCalled();
    expect(mockOnUpdatePassword).not.toHaveBeenCalled();
});

test('clicking profile does not trigger other callbacks', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Profile Information',
        })
    );

    expect(mockOnUpdateProfile).toHaveBeenCalledOnce();
    expect(mockOnUpdateAvatar).not.toHaveBeenCalled();
    expect(mockOnUpdatePassword).not.toHaveBeenCalled();
});

test('clicking password does not trigger other callbacks', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Password',
        })
    );

    expect(mockOnUpdatePassword).toHaveBeenCalledOnce();
    expect(mockOnUpdateAvatar).not.toHaveBeenCalled();
    expect(mockOnUpdateProfile).not.toHaveBeenCalled();
});

// DEFAULT CALLBACKS

test('renders without optional callbacks', () => {
    render(
        <ProfileView
            user={mockUser}
            darkMode={mockDarkMode}
            metricUnits={mockMetricUnits}
        />
    );

    expect(screen.getByText('Username: testuser')).toBeInTheDocument();
});

test('default callbacks do not throw when clicked', () => {
    render(
        <ProfileView
            user={mockUser}
            darkMode={mockDarkMode}
            metricUnits={mockMetricUnits}
        />
    );

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Avatar',
        })
    );

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Profile Information',
        })
    );

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Update Password',
        })
    );

    expect(mockOnUpdateAvatar).not.toHaveBeenCalled();
    expect(mockOnUpdateProfile).not.toHaveBeenCalled();
    expect(mockOnUpdatePassword).not.toHaveBeenCalled();
});
