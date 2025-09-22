import axios from 'axios';

// Base URL for the API
const API_BASE_URL = 'http://localhost:5001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API functions
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  dashboard: () => api.get('/auth/dashboard'),
  profile: () => api.get('/auth/profile'),
};

// OTP API functions
export const otpAPI = {
  sendOTP: (userData) => api.post('/otp/send-otp', userData),
  verifyOTP: (otpData) => api.post('/otp/verify-otp', otpData),
  resendOTP: (email) => api.post('/otp/resend-otp', { email }),
};

export default api;