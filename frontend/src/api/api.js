import { stubApi } from "./stubApi";

export function callApi(path, options = {}) {
    if (process.env.REACT_APP_USE_STUB_BACKEND === "true") {
        return stubApi(path, options);
    }

    return realApi(path, options);
}

/* istanbul ignore next */
async function realApi(path, options = {}) {
    const response = await fetch(path, options);

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}