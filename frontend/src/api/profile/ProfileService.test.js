
import ProfileService from './ProfileService';
import { setStubHandler, resetStubHandler } from '../stubApi';

const originalStubSetting = import.meta.env.VITE_USE_STUB_BACKEND;

// Enable stub backend before each test
beforeEach(() => {
    import.meta.env.VITE_USE_STUB_BACKEND = 'true';
});

// Reset stub handler and environment after each test
afterEach(() => {
    resetStubHandler();
    import.meta.env.VITE_USE_STUB_BACKEND = originalStubSetting;
});

// UPDATE PROFILE

test('successfully updates profile with all fields', async () => {
    const profileData = {
        username: 'newuser',
        units: 'imperial',
        dark_mode: true,
    };

    const expected = {
        id: 1,
        username: 'newuser',
        units: 'imperial',
        dark_mode: true,
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/me') {
            expect(options.method).toBe('PATCH');
            expect(options.headers['Content-Type']).toBe('application/json');
            expect(JSON.parse(options.body)).toEqual(profileData);

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(ProfileService.updateProfile(profileData)).resolves.toEqual(expected);
});

test('successfully updates profile with partial data', async () => {
    const profileData = {
        dark_mode: false,
    };

    const expected = {
        id: 1,
        username: 'testuser',
        units: 'metric',
        dark_mode: false,
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/me') {
            expect(options.method).toBe('PATCH');
            expect(JSON.parse(options.body)).toEqual(profileData);

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(ProfileService.updateProfile(profileData)).resolves.toEqual(expected);
});

test('profile update propagates API errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            throw new Error('Profile update failed');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        ProfileService.updateProfile({ username: 'newuser' })
    ).rejects.toThrow('Profile update failed');
});

// UPDATE PASSWORD

test('successfully updates password', async () => {
    const passwordData = {
        current_password: 'password123',
        new_password: 'newpassword123',
    };

    const expected = {
        detail: 'Password updated successfully',
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/me/password') {
            expect(options.method).toBe('PATCH');
            expect(options.headers['Content-Type']).toBe('application/json');
            expect(JSON.parse(options.body)).toEqual(passwordData);

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(ProfileService.updatePassword(passwordData)).resolves.toEqual(expected);
});

test('password update propagates API errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/me/password') {
            throw new Error('Incorrect current password');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        ProfileService.updatePassword({
            current_password: 'wrongpassword',
            new_password: 'newpassword123',
        })
    ).rejects.toThrow('Incorrect current password');
});
