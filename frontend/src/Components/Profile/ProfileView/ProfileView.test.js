
import { render, screen, fireEvent } from '@testing-library/react';
import { test, expect, vi, beforeEach } from 'vitest';

import ProfileView from './ProfileView';

let mockOnUpdateProfile;
let mockOnUpdatePassword;
let mockOnUpdateAvatar;

let mockUser;

// Reset mocks before each test
beforeEach(() => {
    vi.clearAllMocks();

    mockUser = {
        username: 'testuser',
        units: 'metric',
        dark_mode: false,
    };

    mockOnUpdateProfile = vi.fn();
    mockOnUpdatePassword = vi.fn();
    mockOnUpdateAvatar = vi.fn();
});

// Shared render helper
function renderProfileView(user = mockUser) {
    return render(
        <ProfileView
            user={user}
            onUpdateProfile={mockOnUpdateProfile}
            onUpdatePassword={mockOnUpdatePassword}
            onUpdateAvatar={mockOnUpdateAvatar}
        />
    );
}

// RENDERING

test('renders profile information', () => {
    renderProfileView();

    expect(screen.getByText('Username: testuser')).toBeInTheDocument();
    expect(screen.getByText('Unit: metric')).toBeInTheDocument();
    expect(screen.getByText('Theme: Light Mode')).toBeInTheDocument();
});

test('renders Dark Mode when dark_mode is true', () => {
    mockUser.dark_mode = true;

    renderProfileView();

    expect(screen.getByText('Theme: Dark Mode')).toBeInTheDocument();
});

test('renders Light Mode when dark_mode is false', () => {
    mockUser.dark_mode = false;

    renderProfileView();

    expect(screen.getByText('Theme: Light Mode')).toBeInTheDocument();
});

test('renders profile picture placeholder', () => {
    renderProfileView();

    expect(screen.getByText('Profile Picture')).toBeInTheDocument();
});

test('renders nothing when user is null', () => {
    const { container } = renderProfileView(null);

    expect(container.firstChild).toBeNull();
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
        screen.getByRole('button', { name: 'Update Avatar' })
    );

    expect(mockOnUpdateAvatar).toHaveBeenCalledOnce();
});

test('calls onUpdateProfile when profile button is clicked', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', { name: 'Update Profile Information' })
    );

    expect(mockOnUpdateProfile).toHaveBeenCalledOnce();
});

test('calls onUpdatePassword when password button is clicked', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', { name: 'Update Password' })
    );

    expect(mockOnUpdatePassword).toHaveBeenCalledOnce();
});

// CALLBACK ISOLATION

test('clicking avatar does not trigger other callbacks', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', { name: 'Update Avatar' })
    );

    expect(mockOnUpdateAvatar).toHaveBeenCalledOnce();
    expect(mockOnUpdateProfile).not.toHaveBeenCalled();
    expect(mockOnUpdatePassword).not.toHaveBeenCalled();
});

test('clicking profile does not trigger other callbacks', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', { name: 'Update Profile Information' })
    );

    expect(mockOnUpdateProfile).toHaveBeenCalledOnce();
    expect(mockOnUpdateAvatar).not.toHaveBeenCalled();
    expect(mockOnUpdatePassword).not.toHaveBeenCalled();
});

test('clicking password does not trigger other callbacks', () => {
    renderProfileView();

    fireEvent.click(
        screen.getByRole('button', { name: 'Update Password' })
    );

    expect(mockOnUpdatePassword).toHaveBeenCalledOnce();
    expect(mockOnUpdateAvatar).not.toHaveBeenCalled();
    expect(mockOnUpdateProfile).not.toHaveBeenCalled();
});

// DEFAULT CALLBACKS

test('renders without optional callbacks', () => {
    render(<ProfileView user={mockUser} />);

    expect(screen.getByText('Username: testuser')).toBeInTheDocument();
});

test('default callbacks do not throw when clicked', () => {
    render(<ProfileView user={mockUser} />);

    fireEvent.click(screen.getByRole('button', { name: 'Update Avatar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Update Profile Information' }));
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
});