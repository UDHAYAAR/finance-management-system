import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fintrack_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const storedUser = JSON.parse(localStorage.getItem('fintrack_user') || 'null');
      localStorage.removeItem('fintrack_token');
      localStorage.removeItem('fintrack_user');

      const currentPath = window.location.pathname;
      const isAuthPage = ['/login', '/user/login', '/register', '/user/register'].includes(currentPath);

      if (!isAuthPage) {
        const redirectPath = storedUser?.role === 'ADMIN' || currentPath.startsWith('/admin') ? '/login' : '/user/login';
        window.location.href = redirectPath;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
