import axios from 'axios';

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_URL
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (res) => res,
    (error) => {
        const url = String((error.config && error.config.url) || '');
        if (error.response && error.response.status === 401 && localStorage.getItem('token') && !url.startsWith('/login')) {
            localStorage.clear();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const errorText = (error, fallback) => {
    if (error.response && typeof error.response.data === 'string' && error.response.data) {
        return error.response.data;
    }
    return fallback;
};

export default api;
