import axios from 'axios';
import { API_BASE_URL } from '../constants/api';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for cookies
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage if available
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and errors
let refreshInFlight = null;

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle token expiration (skip for auth endpoints)
    const reqUrl = originalRequest?.url || '';
    const isAuthRoute = reqUrl.includes('/auth/login') || reqUrl.includes('/auth/register') || reqUrl.includes('/auth/refresh');
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;

      try {
        // Debounce refresh requests
        if (!refreshInFlight) {
          refreshInFlight = axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
            .finally(() => { refreshInFlight = null; });
        }
        const response = await refreshInFlight;

        const { accessToken } = response.data.data;

        // Store new token
        localStorage.setItem('accessToken', accessToken);

        // Update original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // If refresh failed due to network (no response), don't logout; surface error
        if (!refreshError.response) {
          return Promise.reject(refreshError);
        }
        // Refresh failed with response -> session expired
        try {
          toast.error('Session expired. Please log in again.');
        } catch {}
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.code === 'ECONNABORTED' || !error.response) {
      // Network / timeout
      const method = (originalRequest?.method || '').toLowerCase();
      const url = originalRequest?.url || '';
      const isGet = method === 'get';
      const isAuth = method === 'post' && (url.includes('/auth/login') || url.includes('/auth/register'));
      if (isGet && !originalRequest._netRetry) {
        originalRequest._netRetry = true;
        try {
          toast.error('Network issue, retrying...');
        } catch {}
        return api(originalRequest);
      }
      if (isAuth && !originalRequest._netRetry) {
        originalRequest._netRetry = true;
        try {
          toast.error('Network issue, retrying login...');
        } catch {}
        return api(originalRequest);
      }
      try { toast.error('Network error. Please try again.'); } catch {}
    } else if (error.message) {
      try { toast.error(error.message); } catch {}
    }

    return Promise.reject(error);
  }
);

export default api;
