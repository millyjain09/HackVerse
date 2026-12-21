import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 45000,
  withCredentials: true,
});

// Attach token from localStorage if present (for compatibility)
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses globally: clear auth and redirect to login
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear local auth data
      localStorage.removeItem('token');
      localStorage.removeItem('devdash_token');
      localStorage.removeItem('userId');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default API;
