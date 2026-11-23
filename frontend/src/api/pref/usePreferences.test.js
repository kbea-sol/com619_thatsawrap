
import { renderHook, waitFor, act } from '@testing-library/react';
import { test, expect, beforeEach, afterEach, vi } from 'vitest';

import usePreferences from './usePreferences';
import { useAuthContext } from '../auth/AuthContext';
import PreferencesService from './PreferencesService';

import { setStubHandler, resetStubHandler } from '../stubApi';

vi.mock('../auth/AuthContext', () => ({
    useAuthContext: vi.fn(),
}));

const originalStubSetting = import.meta.env.VITE_USE_STUB_BACKEND;

const mockUser = {
    id: 1,
    username: 'testuser',
};

// Enable stub backend before each test
beforeEach(() => {
    vi.clearAllMocks();

    import.meta.env.VITE_USE_STUB_BACKEND = 'true';

    localStorage.clear();

    useAuthContext.mockReturnValue({
        user: mockUser,
        loading: false,
    });
});

// Reset stub handler and environment after each test
afterEach(() => {
    resetStubHandler();
    import.meta.env.VITE_USE_STUB_BACKEND = originalStubSetting;
    localStorage.clear();
});

// INITIALISATION

test('starts with default preference values', () => {
    useAuthContext.mockReturnValue({
        user: null,
        loading: true,
    });

    const { result } = renderHook(() => usePreferences());

    expect(result.current.darkMode).toBe(false);
    expect(result.current.metricUnits).toBe(true);
});

test('does not load preferences while authentication is loading', () => {
    useAuthContext.mockReturnValue({
        user: null,
        loading: true,
    });

    const { result } = renderHook(() => usePreferences());

    expect(result.current.darkMode).toBe(false);
    expect(result.current.metricUnits).toBe(true);
});

test('loads user preferences on initialisation', async () => {
    const expected = {
        dark_mode: true,
        units: 'imperial',
    };

    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.darkMode).toBe(true);
        expect(result.current.metricUnits).toBe(false);
    });
});

test('loads default values when preferences are missing', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {};
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.darkMode).toBe(false);
        expect(result.current.metricUnits).toBe(true);
    });
});

test('loads metric units when user has metric preferences', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });
});

test('defaults to metric units when user has no units preference', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });
});

test('handles preference retrieval errors', async () => {
    const consoleSpy = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});

    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            throw new Error('Failed to load preferences');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
    });

    expect(result.current.darkMode).toBe(false);
    expect(result.current.metricUnits).toBe(true);

    consoleSpy.mockRestore();
});

// GUEST PREFERENCES

test('loads guest preferences from localStorage', async () => {
    useAuthContext.mockReturnValue({
        user: null,
        loading: false,
    });

    localStorage.setItem('darkMode', 'true');
    localStorage.setItem('metricUnits', 'false');

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.darkMode).toBe(true);
        expect(result.current.metricUnits).toBe(false);
    });
});

test('uses default guest preferences when localStorage is empty', async () => {
    useAuthContext.mockReturnValue({
        user: null,
        loading: false,
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.darkMode).toBe(false);
        expect(result.current.metricUnits).toBe(true);
    });
});

// UPDATE PREFERENCES

test('updates dark mode preference', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.darkMode).toBe(false);
    });

    act(() => {
        result.current.setDarkMode(true);
    });

    expect(result.current.darkMode).toBe(true);
});

test('updates metric units preference', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });

    act(() => {
        result.current.setMetricUnits(false);
    });

    expect(result.current.metricUnits).toBe(false);
});

// UPDATE PREFERENCES CONTEXT

test('updates preferences using updatePreferences', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });

    act(() => {
        result.current.updatePreferences({
            dark_mode: true,
            units: 'imperial',
        });
    });

    expect(result.current.darkMode).toBe(true);
    expect(result.current.metricUnits).toBe(false);
});

test('does nothing when updatePreferences receives null', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });

    act(() => {
        result.current.updatePreferences(null);
    });

    expect(result.current.darkMode).toBe(false);
    expect(result.current.metricUnits).toBe(true);
});

// GUEST PREFERENCE UPDATES

test('saves dark mode changes to localStorage for guests', async () => {
    useAuthContext.mockReturnValue({
        user: null,
        loading: false,
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });

    act(() => {
        result.current.setDarkMode(true);
    });

    await waitFor(() => {
        expect(localStorage.getItem('darkMode')).toBe('true');
    });
});

test('saves metric unit changes to localStorage for guests', async () => {
    useAuthContext.mockReturnValue({
        user: null,
        loading: false,
    });

    const { result } = renderHook(() => usePreferences());

    await waitFor(() => {
        expect(result.current.metricUnits).toBe(true);
    });

    act(() => {
        result.current.setMetricUnits(false);
    });

    await waitFor(() => {
        expect(localStorage.getItem('metricUnits')).toBe('false');
    });
});

// THEME

test('applies light theme to document by default', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: false,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    renderHook(() => usePreferences());

    await waitFor(() => {
        expect(document.documentElement).toHaveAttribute(
            'data-theme',
            'light'
        );
    });
});

test('applies dark theme to document when dark mode is enabled', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/preferences') {
            return {
                dark_mode: true,
                units: 'metric',
            };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    renderHook(() => usePreferences());

    await waitFor(() => {
        expect(document.documentElement).toHaveAttribute(
            'data-theme',
            'dark'
        );
    });
});
