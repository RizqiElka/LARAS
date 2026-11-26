import api from './api';
import { setActiveRole } from '@/lib/role';

const USER_KEY = 'laras_user';

export const getSsoAuthorizeUrl = () => {
  const ssoUrl = (import.meta.env.VITE_SSO_URL || 'http://localhost:8002').replace(/\/+$/, '');
  const callbackUrl =
    import.meta.env.VITE_SSO_CALLBACK_URL || `${window.location.origin}/sso/callback`;
  return `${ssoUrl}/sso/authorize?redirect_uri=${encodeURIComponent(callbackUrl)}`;
};

export const exchangeSsoCode = async (payload) => {
  const body = typeof payload === 'string' ? { code: payload } : payload;
  const { data } = await api.post('sso/exchange', body);
  return data;
};

export const saveAuthSession = ({ token, user, pegawai }) => {
  if (token) {
    localStorage.setItem('token', token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify({ ...user, pegawai: pegawai || null }));
    if (user.role) {
      setActiveRole(user.role);
    }
  }
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem(USER_KEY);
};
