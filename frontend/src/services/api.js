export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getStoredToken = () =>
  localStorage.getItem('hylire_token') || sessionStorage.getItem('hylire_token');

export const buildHeaders = (token, hasBody = false) => {
  const authToken = token ?? getStoredToken();
  const headers = {};
  if (hasBody) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
};

export const apiRequest = async (path, { method = 'GET', body, token } = {}) => {
  const hasBody = body !== undefined;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: buildHeaders(token, hasBody),
    ...(hasBody ? { body: JSON.stringify(body) } : {})
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errData = await response.json();
      if (errData?.error) errorMessage = errData.error;
    } catch {
      // Ignore JSON parse failures on non-JSON error responses
    }
    const err = new Error(errorMessage);
    err.status = response.status;
    throw err;
  }

  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};
