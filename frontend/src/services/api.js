import axios from 'axios';

// Central Axios instance used by all service files.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('devdash_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Helper to simulate realistic network latency for mock services (kept for backward compat)
export const mockDelay = (data, ms = 400) =>
  new Promise((resolve) => setTimeout(() => resolve(data), ms));
