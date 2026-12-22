import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('rk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
};

export const catalogApi = {
  categories: () => apiClient.get('/catalog/categories').then((r) => r.data),
  products: (params) => apiClient.get('/catalog/products', { params }).then((r) => r.data),
  product: (id) => apiClient.get(`/catalog/products/${id}`).then((r) => r.data),
};

export const orderApi = {
  create: (payload) => apiClient.post('/orders', payload).then((r) => r.data),
  myOrders: () => apiClient.get('/orders/my').then((r) => r.data),
  get: (id) => apiClient.get(`/orders/${id}`).then((r) => r.data),
};

export const quoteApi = {
  create: (payload) => apiClient.post('/quotes', payload).then((r) => r.data),
  myQuotes: () => apiClient.get('/quotes/my').then((r) => r.data),
  downloadPdf: async (id) => {
    const res = await apiClient.get(`/quotes/${id}/pdf`, { responseType: 'blob' });
    const refNo = `RK-QT-${String(id).slice(0, 8).toUpperCase()}.pdf`;
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', refNo);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return refNo;
  },
  downloadAttachment: async (id, filename) => {
    const res = await apiClient.get(`/quotes/${id}/attachment`, { responseType: 'blob' });
    const safeName = filename || `RK-Quotation-${String(id).slice(0, 8).toUpperCase()}.pdf`;
    const url = window.URL.createObjectURL(res.data);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', safeName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return safeName;
  },
};

export const paymentApi = {
  status: () => apiClient.get('/payments/status').then((r) => r.data),
  createRazorpayOrder: (orderId) =>
    apiClient.post('/payments/razorpay/create-order', { orderId }).then((r) => r.data),
  verify: (payload) => apiClient.post('/payments/razorpay/verify', payload).then((r) => r.data),
};

export const aiApi = {
  status: () => apiClient.get('/ai/status').then((r) => r.data),
  suggest: (payload) => apiClient.post('/ai/suggest', payload).then((r) => r.data),
};

export const adminApi = {
  dashboard: () => apiClient.get('/admin/dashboard').then((r) => r.data),
  products: (params) => apiClient.get('/admin/products', { params }).then((r) => r.data),
  createProduct: (payload) => apiClient.post('/admin/products', payload).then((r) => r.data),
  updateProduct: (id, payload) => apiClient.put(`/admin/products/${id}`, payload).then((r) => r.data),
  discontinueProduct: (id) => apiClient.delete(`/admin/products/${id}`),
  addVariant: (productId, payload) =>
    apiClient.post(`/admin/products/${productId}/variants`, payload).then((r) => r.data),
  adjustStock: (variantId, payload) =>
    apiClient.patch(`/admin/variants/${variantId}/stock`, payload).then((r) => r.data),
  orders: () => apiClient.get('/admin/orders').then((r) => r.data),
  updateOrderStatus: (id, status) =>
    apiClient.patch(`/admin/orders/${id}/status`, { status }).then((r) => r.data),
  quotes: () => apiClient.get('/admin/quotes').then((r) => r.data),
  respondQuote: (id, payload) => apiClient.patch(`/admin/quotes/${id}`, payload).then((r) => r.data),
  uploadQuoteAttachment: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient
      .post(`/admin/quotes/${id}/attachment`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};
