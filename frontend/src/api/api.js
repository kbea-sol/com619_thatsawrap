import { stubApi } from './stubApi';

/* istanbul ignore next */
export function callApi(path, options = {}) {
  if (import.meta.env.VITE_USE_STUB_BACKEND === 'true') {
    return stubApi(path, options);
  }

  return realApi(path, options);
}

/* istanbul ignore next */
async function realApi(path, options = {}) {
  const response = await fetch(path, options);

  if (!response.ok) {
    const responseBody = await response.text();

    console.error(`API request failed: ${responseBody}`);

    //Modifiable variable, default value
    let detail = `API request failed: ${response.status}`;

    //attempt to parse as json, if no value fallback to detail
    //if json error fallback to response body
    try {
      const data = JSON.parse(responseBody);
      detail = data.detail || detail;
    } catch {
      detail = responseBody || detail;
    }
    //and throw
    throw new Error(detail);
  }

  if (response.status === 204) {
    return null;
  }

  if (options.responseType === 'blob') {
    return response.blob();
  }

  const responseBody = await response.text();

  return JSON.parse(responseBody);
}
