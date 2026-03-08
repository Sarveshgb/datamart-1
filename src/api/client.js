import axios from 'axios';

// Create an Axios instance with base URL and default configurations
export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'https://datamart-2.onrender.com/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const productApi = {
    // Fetch products with support for pagination, sorting, and filtering
    getProducts: async (params) => {
        const response = await apiClient.get('/products', { params });
        return response.data;
    },

    // Fetch a single product by ID
    getProductById: async (id) => {
        const response = await apiClient.get(`/products/${id}`);
        return response.data;
    },
};
