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
    console.error(`API request failed: ${responseBody}`)

    //Modifiable variable, default value
    let detail = `API request failed: ${response.status}`;

    //attempt to parse as json, if no value fallback to detail
    //if json error fallback to response body
    try{
      const data = JSON.parse(responseBody)
      detail = data.detail || detail
    } catch{
      detail = responseBody || detail
    }
    //and throw
    throw new Error(detail)
  }

  if (response.status === 204) {
    console.log('received error 204');
    return null;
  }

  const data = await response.json();

  console.log('API response:', data);

  if (!response.ok) {
    throw new Error(data.detail || `API request failed: ${response.status}`)
  }

  return data;
}
