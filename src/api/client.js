const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const TOKEN_KEY = 'vcrms_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0);
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:expired'));
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  }
  return data;
}

// Every function below maps 1:1 to a route in the backend.
export const api = {
  register: (payload) => request('/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/login', { method: 'POST', body: payload, auth: false }),
  profile: () => request('/profile'),
  users: () => request('/users'), // EDITOR only
  records: () => request('/records'),
  createRecord: (payload) => request('/records', { method: 'POST', body: payload }), // EDITOR only
  updateRecord: (id, payload) => request(`/records/${id}`, { method: 'PUT', body: payload }), // creator only
  versions: (id) => request(`/records/${id}/versions`),
  profileRequests: () => request('/profile-change-requests'),
  submitProfileRequest: (payload) =>
    request('/profile-change-requests', { method: 'POST', body: payload }), // VIEWER only
  decideProfileRequest: (id, status) =>
    request(`/profile-change-requests/${id}`, { method: 'PATCH', body: { status } }) // EDITOR only
};
