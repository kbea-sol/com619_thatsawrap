import { stubApi } from "./stubApi";

export function callApi(path, options = {}) {
    if (import.meta.env.VITE_USE_STUB_BACKEND === "true") {
        return stubApi(path, options);
    }

    return realApi(path, options);
}

/* istanbul ignore next */
async function realApi(path, options = {}) {
    const response = await fetch(path, options);

    const responseBody = await response.text();

    console.log("API status:", response.status);
    console.log("API response:", responseBody);

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status} - ${responseBody}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}