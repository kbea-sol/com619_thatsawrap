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

  const responseBody = await response.text();

  console.log('API response:', responseBody);

  if (!response.ok) {
    const data = await response.json()
    console.log(`API request failed: ${responseBody}`)
    throw new Error(data.detail || `API request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return JSON.parse(responseBody);
}
