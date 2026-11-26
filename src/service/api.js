import axios from 'axios';
import { getActiveRole } from '@/lib/role';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const role = getActiveRole();
  config.headers['X-User-Role'] = role.id;
  return config;
});

export default api;
