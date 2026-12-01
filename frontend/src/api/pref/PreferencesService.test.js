
import PreferencesService from './PreferencesService';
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

// GET PREFERENCES

test('successfully retrieves user preferences', async () => {
    const expected = {
        units: 'metric',
        dark_mode: false,
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/preferences') {
            expect(options.method).toBeUndefined();

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        PreferencesService.getPreferences()
    ).resolves.toEqual(expected);
});

test('getPreferences propagates API errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            throw new Error('Failed to retrieve preferences');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        PreferencesService.getPreferences()
    ).rejects.toThrow('Failed to retrieve preferences');
});

// UPDATE PREFERENCES

test('successfully updates user preferences', async () => {
    const preferences = {
        units: 'imperial',
        dark_mode: true,
    };

    const expected = {
        units: 'imperial',
        dark_mode: true,
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/preferences') {
            expect(options.method).toBe('PATCH');

            expect(options.headers['Content-Type']).toBe('application/json');

            expect(options.body).toBe(JSON.stringify(preferences));

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        PreferencesService.updatePreferences(preferences)
    ).resolves.toEqual(expected);
});

test('updates only the units preference', async () => {
    const preferences = {
        units: 'imperial',
    };

    const expected = {
        units: 'imperial',
        dark_mode: false,
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/preferences') {
            expect(options.method).toBe('PATCH');

            expect(options.body).toBe(JSON.stringify(preferences));

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        PreferencesService.updatePreferences(preferences)
    ).resolves.toEqual(expected);
});

test('updates only the theme preference', async () => {
    const preferences = {
        dark_mode: true,
    };

    const expected = {
        units: 'metric',
        dark_mode: true,
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/preferences') {
            expect(options.method).toBe('PATCH');

            expect(options.body).toBe(JSON.stringify(preferences));

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        PreferencesService.updatePreferences(preferences)
    ).resolves.toEqual(expected);
});

test('updatePreferences propagates API errors', async () => {
    const preferences = {
        units: 'imperial',
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/users/preferences') {
            expect(options.method).toBe('PATCH');

            throw new Error('Failed to update preferences');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        PreferencesService.updatePreferences(preferences)
    ).rejects.toThrow('Failed to update preferences');
});
