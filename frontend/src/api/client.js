const API_BASE_URL = 'http://127.0.0.1:3001/api';

async function request(endpoint, method = 'GET', body = null, userId = null) {
  const headers = {};

  if (userId) {
    headers['X-User-Id'] = userId;
  }

  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const result = await response.json();

  if (!response.ok) {
    const error = new Error(
      result.error?.message || 'Something went wrong'
    );

    error.status = response.status;
    error.code = result.error?.code;
    error.details = result.error?.details;

    throw error;
  }

  return result;
}

export const api = {
  get(endpoint, userId = null) {
    return request(endpoint, 'GET', null, userId);
  },

  post(endpoint, body, userId = null) {
    return request(endpoint, 'POST', body, userId);
  },

  patch(endpoint, body, userId = null) {
    return request(endpoint, 'PATCH', body, userId);
  },

  delete(endpoint, userId = null) {
    return request(endpoint, 'DELETE', null, userId);
  },
};