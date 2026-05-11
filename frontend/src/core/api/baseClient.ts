import axios from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const baseClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable sending cookies with requests
});

// Request Interceptor: Inject Auth Token (from localStorage as fallback)
baseClient.interceptors.request.use(
  (config) => {
    // With httpOnly cookies, the browser automatically sends them
    // This is just a fallback for localStorage tokens if cookies aren't set
    const token = localStorage.getItem('authToken') || localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Common Errors
baseClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      // Unauthorized: Clear session and redirect to login
      localStorage.clear();
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
      }
    } else if (status === 403) {
      // Check for specific error codes that might be handled by the caller
      const errorCode = error.response?.data?.error;
      const suppressedCodes = ['PENDING_APPROVAL', 'REJECTED'];
      
      if (!errorCode || !suppressedCodes.includes(errorCode)) {
        toast.error("You don't have permission to perform this action.");
      }
    } else if (status >= 500) {
      toast.error('Server error. Please try again later.');
    }

    return Promise.reject(error);
  }
);

export default baseClient;
