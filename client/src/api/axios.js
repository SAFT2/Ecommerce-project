import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error?.response) {
      const networkMessage =
        'Cannot reach the backend API. Make sure the server is running at ' + API_BASE_URL;

      error.message = networkMessage;
      error.userMessage = networkMessage;

      return Promise.reject(error);
    }

    const backendMessage = error?.response?.data?.message;
    const message = backendMessage || error?.message || 'Something went wrong';

    error.message = message;
    error.userMessage = message;

    return Promise.reject(error);
  }
);

export default api;