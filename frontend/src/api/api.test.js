import { callApi } from "./api";
import {
    setStubHandler,
    resetStubHandler
} from "./stubApi";

const originalStubSetting = import.meta.env.REACT_APP_USE_STUB_BACKEND;

// Set the environment variable to use the stub to true before each test
beforeEach(() => {
    import.meta.env.VITE_USE_STUB_BACKEND = "true";
});

// Reset the environment variable to not use the stub after each test
afterEach(() => {
    resetStubHandler();
    import.meta.env.VITE_USE_STUB_BACKEND = originalStubSetting;
});

// Test of the callApi method using a backend stub
test("returns the JSON defined by the test", async () => {
    // Define the expected json
    const expected = {
        id: 1,
        name: "Test user"
    };

    setStubHandler(async (path) => {
        if (path === "/api/users/1") { // Set the stubHandler to return the expected value if the correct path is received
            return expected;
        }

        throw new Error(`Unexpected path: ${path}`); // Throw an exception if it's the wrong path
    });

    // Call the callApi method with the path you want to test and ensure the correct response is received
    await expect(callApi("/api/users/1"))
        .resolves.toEqual(expected);
});