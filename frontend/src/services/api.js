const BASE = process.env.REACT_APP_API_URL || '/api';

const apiFetch = async (path, options = {}) => {
  const token = localStorage.getItem('fh_token');
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const authApi = {
  register: (body) => apiFetch('/auth/register', { method: 'POST', body }),
  login: (body) => apiFetch('/auth/login', { method: 'POST', body }),
  googleAuth: (body) => apiFetch('/auth/google', { method: 'POST', body }),
  me: () => apiFetch('/auth/me'),
};

export const usersApi = {
  updateProfile: (body) => apiFetch('/users/profile', { method: 'PUT', body }),
  getStats: () => apiFetch('/users/stats'),
  getPartners: () => apiFetch('/users/partners'),
  getPartnerSuggestions: () => apiFetch('/users/partners'),
};

export const roomsApi = {
  list: () => apiFetch('/rooms'),
  getRooms: () => apiFetch('/rooms'),
  get: (id) => apiFetch(`/rooms/${id}`),
  create: (body) => apiFetch('/rooms', { method: 'POST', body }),
  join: (id, body) => apiFetch(`/rooms/${id}/join`, { method: 'POST', body }),
  joinRoom: (id, body) => apiFetch(`/rooms/${id}/join`, { method: 'POST', body }),
  joinByCode: (body) => apiFetch('/rooms/join-by-code', { method: 'POST', body }),
  leave: (id) => apiFetch(`/rooms/${id}/leave`, { method: 'DELETE' }),
  delete: (id) => apiFetch(`/rooms/${id}`, { method: 'DELETE' }),
  getMessages: (id) => apiFetch(`/rooms/${id}/messages`),
};

export const tasksApi = {
  list: (roomId) => apiFetch(`/tasks${roomId ? `?roomId=${roomId}` : ''}`),
  create: (body) => apiFetch('/tasks', { method: 'POST', body }),
  update: (id, body) => apiFetch(`/tasks/${id}`, { method: 'PUT', body }),
  delete: (id) => apiFetch(`/tasks/${id}`, { method: 'DELETE' }),
};

export const sessionsApi = {
  start: (body) => apiFetch('/sessions', { method: 'POST', body }),
  complete: (id) => apiFetch(`/sessions/${id}/complete`, { method: 'PATCH' }),
};

export const leaderboardApi = {
  get: () => apiFetch('/leaderboard'),
};

export default apiFetch;
