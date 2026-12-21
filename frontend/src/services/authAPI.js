import { api } from './api';

export async function login(email, password) {
  const res = await api.post('/auth/login', { email, password });
  return res.data;
}

export async function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('devdash_token');
  localStorage.removeItem('userId');
  localStorage.removeItem('user');
  const res = await api.post('/auth/logout').catch(() => ({ data: { success: true } }));
  return res.data;
}

export async function getCurrentUser() {
  const res = await api.get('/auth/me');
  return res.data;
}
