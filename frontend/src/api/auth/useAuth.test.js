
import { renderHook, waitFor, act } from '@testing-library/react';
import { test, expect, beforeEach, afterEach } from 'vitest';

import useAuth from './useAuth';

import {
    setStubHandler,
    resetStubHandler
} from '../stubApi';

const originalStubSetting = import.meta.env.VITE_USE_STUB_BACKEND;

// Enable stub backend before each test
beforeEach(() => {
    import.meta.env.VITE_USE_STUB_BACKEND = "true";
});

// Reset stub handler and environment after each test
afterEach(() => {
    resetStubHandler();
    import.meta.env.VITE_USE_STUB_BACKEND = originalStubSetting;
});


// INITIALISATION

test('starts in loading state', () => {
    setStubHandler(async () => new Promise(() => {}));

    const { result } = renderHook(() => useAuth());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBe(null);
});

test('retrieves current user on initialisation', async () => {
    const expected = {
        id: 1,
        username: 'testuser'
    };

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toEqual(expected);
});

test('sets user to null if retrieval fails', async () => {
    setStubHandler(async () => {
        throw new Error('Unauthorised');
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBe(null);
});


// LOGIN

test('successfully logs in and updates user', async () => {
    const expected = {
        id: 1,
        username: 'testuser'
    };

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return expected;
        }

        if (path === '/api/auth/login') {
            return { access_token: 'test-token' };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    await act(async () => {
        await result.current.login('testuser', 'password123');
    });

    expect(result.current.user).toEqual(expected);
});

test('propagates login errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return null;
        }

        if (path === '/api/auth/login') {
            throw new Error('Invalid credentials');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    await expect(
        act(async () => {
            await result.current.login('testuser', 'wrongpassword');
        })
    ).rejects.toThrow('Invalid credentials');
});

test('throws if authenticated user cannot be retrieved', async () => {
    let userRequestCount = 0;

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            userRequestCount++;
            return null;
        }

        if (path === '/api/auth/login') {
            return { access_token: 'test-token' };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    await expect(
        act(async () => {
            await result.current.login('testuser', 'password123');
        })
    ).rejects.toThrow('Unable to retrieve authenticated user');

    expect(userRequestCount).toBe(2);
});


// LOGOUT

test('successfully logs out and clears user', async () => {
    const expected = {
        id: 1,
        username: 'testuser'
    };

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return expected;
        }

        if (path === '/api/auth/logout') {
            return {};
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.user).toEqual(expected);
    });

    await act(async () => {
        await result.current.logout();
    });

    expect(result.current.user).toBe(null);
});

test('propagates logout errors without clearing user', async () => {
    const expected = {
        id: 1,
        username: 'testuser'
    };

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return expected;
        }

        if (path === '/api/auth/logout') {
            throw new Error('Logout failed');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.user).toEqual(expected);
    });

    await expect(
        act(async () => {
            await result.current.logout();
        })
    ).rejects.toThrow('Logout failed');

    expect(result.current.user).toEqual(expected);
});

// REGISTRATION

test('successfully registers and updates user', async () => {
    const expected = {
        id: 2,
        username: 'newuser'
    };

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return expected;
        }

        if (path === '/api/auth/register') {
            return { access_token: 'test-token' };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    await act(async () => {
        await result.current.register('newuser', 'password123');
    });

    expect(result.current.user).toEqual(expected);
});

test('propagates registration errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            return null;
        }

        if (path === '/api/auth/register') {
            throw new Error('Username already exists');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    await expect(
        act(async () => {
            await result.current.register('newuser', 'password123');
        })
    ).rejects.toThrow('Username already exists');
});

test('throws if user cannot be retrieved after registration', async () => {
    let userRequestCount = 0;

    setStubHandler(async (path) => {
        if (path === '/api/users/me') {
            userRequestCount++;
            return null;
        }

        if (path === '/api/auth/register') {
            return { access_token: 'test-token' };
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
        expect(result.current.loading).toBe(false);
    });

    await expect(
        act(async () => {
            await result.current.register('newuser', 'password123');
        })
    ).rejects.toThrow('Unable to retrieve authenticated user');

    expect(userRequestCount).toBe(2);
});