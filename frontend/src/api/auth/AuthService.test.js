
import AuthService from "./AuthService";
import {
    setStubHandler,
    resetStubHandler
} from "../stubApi";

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


// GET CURRENT USER
test("returns the current user", async () => {
    const expected = {
        id: 1,
        username: "testuser"
    };

    setStubHandler(async (path) => {
        if (path === "/api/users/me") {
            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(AuthService.getCurrentUser())
        .resolves.toEqual(expected);
});


// LOGIN
test("successfully logs in with valid credentials", async () => {
    const expected = {
        access_token: "test-token",
        token_type: "bearer"
    };

    setStubHandler(async (path, options) => {
        if (path === "/api/auth/login") {
            expect(options.method).toBe("POST");

            expect(options.headers["Content-Type"])
                .toBe("application/x-www-form-urlencoded");

            expect(options.body.get("username")).toBe("testuser");
            expect(options.body.get("password")).toBe("password123");

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(AuthService.login("testuser", "password123"))
        .resolves.toEqual(expected);
});


// LOGOUT
test("successfully logs out", async () => {
    const expected = {
        message: "Logged out"
    };

    setStubHandler(async (path, options) => {
        if (path === "/api/auth/logout") {
            expect(options.method).toBe("POST");

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(AuthService.logout())
        .resolves.toEqual(expected);
});

// REGISTER

test('register sends correct request and returns response', async () => {
    const expected = {
        id: 1,
        username: 'testuser'
    };

    setStubHandler(async (path, options) => {
        if (path === '/api/auth/register') {
            expect(options.method).toBe('POST');

            expect(options.headers['Content-Type'])
                .toBe('application/x-www-form-urlencoded');

            expect(options.body.get('username')).toBe('testuser');
            expect(options.body.get('password')).toBe('password123');

            return expected;
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        AuthService.register('testuser', 'password123')
    ).resolves.toEqual(expected);
});

test('register propagates API errors', async () => {
    setStubHandler(async (path) => {
        if (path === '/api/auth/register') {
            throw new Error('Username already exists');
        }

        throw new Error(`Unexpected path: ${path}`);
    });

    await expect(
        AuthService.register('testuser', 'password123')
    ).rejects.toThrow('Username already exists');
});