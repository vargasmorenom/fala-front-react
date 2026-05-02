import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

let _onForcedLogout = null;

export function setLogoutCallback(cb) {
  _onForcedLogout = cb;
}

api.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        await axios.post(`${BASE_URL}/api/auth/refresh-token`, {}, { withCredentials: true });
        return api(original);
      } catch {
        _onForcedLogout?.();
      }
    }
    return Promise.reject(error);
  }
);

const unwrap = res => res.data?.data ?? res.data;

export const authService = {
  register: (body) => api.post('/api/auth/register', body).then(unwrap),
  login: (body) => api.post('/api/auth/login', body).then(unwrap),
  me: () => api.get('/api/auth/me').then(unwrap),
  logout: () => api.post('/api/auth/logout').then(unwrap),
};

export const taskService = {
  getAll: () => api.get('/api/posts').then(unwrap),
  getById: (id) => api.get(`/api/posts/${id}`).then(unwrap),
  create: (task) => api.post('/api/posts', task).then(unwrap),
  update: (id, task) => api.put(`/api/posts/${id}`, task).then(unwrap),
  remove: (id) => api.delete(`/api/posts/${id}`).then(unwrap),
};
