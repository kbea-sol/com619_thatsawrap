// By default the stub should throw an exception
const defaultHandler = async (path) => {
    /* istanbul ignore next */
    throw new Error(`No stub defined for ${path}`);
};

let stubHandler = defaultHandler;

// Allow tests to set the stubHandler to whatever they want
export function setStubHandler(handler) {
    stubHandler = handler;
}

// Reset the stubandler to its default
export function resetStubHandler() {
    stubHandler = defaultHandler;
}

// Carries out the stubbe dbehaviour
export function stubApi(path, options = {}) {
    return stubHandler(path, options);
}