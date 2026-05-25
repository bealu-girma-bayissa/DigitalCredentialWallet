import axios from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const baseClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor: Inject Auth Token
baseClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken') || localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Errors & Auto-Logout on Session Expiry
baseClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      // Clear session data
      localStorage.removeItem('authToken');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userName');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userRoles');

      // Fire a custom event so the auth hook can update its React state
      window.dispatchEvent(new CustomEvent('auth:logout'));

      // Only redirect if not already on login/register pages (avoid redirect loops)
      const publicPaths = ['/login', '/register', '/auth/', '/'];
      const currentPath = window.location.pathname;
      const isPublic = publicPaths.some(p => currentPath.startsWith(p));

      if (!isPublic && !currentPath.startsWith('/login')) {
        toast.error('Session expired. Please log in again.');
        window.location.href = '/?openLogin=true';
      }

      return Promise.reject(error);
    }

    if (status === 429) {
      toast.error('Too many requests. Please wait a moment before trying again.');
    } else if (status === 403) {
      const errorCode = error.response?.data?.error;
      const suppressedCodes = ['PENDING_APPROVAL', 'REJECTED'];
      if (!errorCode || !suppressedCodes.includes(errorCode)) {
        toast.error("You don't have permission to perform this action.");
      }
    } else if (status === 404) {
      // Silently handle 404 - let the calling code handle it
    } else if (status && status >= 500) {
      toast.error('Server error. Please try again later.');
    }

    return Promise.reject(error);
  }
);

export default baseClient;