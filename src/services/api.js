import axios from 'axios';

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/v1/`,
    // headers: {
    //     'Content-Type': 'application/json',
    // },
});

// Add a request interceptor to include auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        const url = config.url || '';
        const protectedSiteRoutes = [
            '/site/enrollments/',
            '/site/shopify/wishlist',
            '/site/shopify/orders',
        ];
        const shouldAttachToken =
            token &&
            (
                !url.includes('/site/') ||
                protectedSiteRoutes.some((route) => url.includes(route))
            );

        if (shouldAttachToken) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle unauthorized errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Optional: window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
