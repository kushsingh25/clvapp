import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Customer APIs
export const createCustomer = (data) => api.post('/customers', data);
export const loginCustomer = (data) => api.post('/customers/login', data); // ADD THIS LINE
export const getCustomer = (id) => api.get(`/customers/${id}`);
export const getAllCustomers = () => api.get('/customers');
export const getCustomerByEmail = (email) => api.get(`/customers/email/${email}`);

// Product APIs
export const getAllProducts = () => api.get('/products');
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products', data);

// Purchase APIs
export const createPurchase = (data) => api.post('/purchases', data);
export const getCustomerPurchases = (customerId) => api.get(`/purchases/customer/${customerId}`);

// Analytics APIs
export const getCLVPrediction = (customerId) => api.get(`/analytics/clv/${customerId}`);
export const getRFMScores = (customerId) => api.get(`/analytics/rfm/${customerId}`);
export const getDashboard = () => api.get('/analytics/dashboard');
export const triggerBatchUpdate = () => api.post('/analytics/batch/update');

export default api;
