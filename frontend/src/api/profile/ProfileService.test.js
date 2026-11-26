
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

// GET AVATAR

test('successfully retrieves user avatar', async () => {
    const userId = 1;
    const expected = new Blob(['avatar image'], { type: 'image/png' });

    setStubHandler(async (path, options) => {
        if (path === `/api/users/${userId}/avatar`) {
            expect(options.responseType).toBe('blob');

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(ProfileService.getAvatar(userId)).resolves.toEqual(expected);
});

test('retrieves avatar using the correct user ID', async () => {
    const userId = 42;
    const expected = new Blob(['avatar'], { type: 'image/png' });

    setStubHandler(async (path) => {
        expect(path).toBe(`/api/users/${userId}/avatar`);

        return expected;
    });

    await expect(ProfileService.getAvatar(userId)).resolves.toEqual(expected);
});

test('avatar retrieval propagates API errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/1/avatar') {
            throw new Error('Avatar retrieval failed');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        ProfileService.getAvatar(1)
    ).rejects.toThrow('Avatar retrieval failed');
});

// UPDATE AVATAR

test('successfully uploads user avatar', async () => {
    const image = new File(
        ['avatar image'],
        'avatar.png',
        { type: 'image/png' }
    );

    const expected = {
        detail: 'Avatar updated successfully',
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/me/avatar') {
            expect(options.method).toBe('POST');
            expect(options.body).toBeInstanceOf(FormData);

            expect(options.body.get('pfp_blob')).toBe(image);

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        ProfileService.updateAvatar(image)
    ).resolves.toEqual(expected);
});

test('uploads avatar using the correct FormData field', async () => {
    const image = new File(
        ['new avatar'],
        'profile.jpg',
        { type: 'image/jpeg' }
    );

    setStubHandler(async (path, options) => {
        if (path === '/api/users/me/avatar') {
            const formData = options.body;

            expect(formData).toBeInstanceOf(FormData);
            expect(formData.has('pfp_blob')).toBe(true);
            expect(formData.get('pfp_blob')).toBe(image);

            return { success: true };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        ProfileService.updateAvatar(image)
    ).resolves.toEqual({ success: true });
});

test('avatar update propagates API errors', async () => {
    const image = new File(
        ['avatar'],
        'avatar.png',
        { type: 'image/png' }
    );

    setStubHandler(async (path) => {
        if (path === '/api/users/me/avatar') {
            throw new Error('Avatar upload failed');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        ProfileService.updateAvatar(image)
    ).rejects.toThrow('Avatar upload failed');
});