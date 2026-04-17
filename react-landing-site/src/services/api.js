import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('🔑 Sending request with token:', token.substring(0, 20) + '...');
  } else {
    console.log('⚠️ No token found in localStorage');
  }
  return config;
});

// Handle token expiration/invalid token errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log('❌ Token invalid/expired - clearing localStorage');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect to login if not already there
      if (window.location.pathname !== '/') {
        alert('Your session has expired. Please login again.');
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  googleLogin: (data) => api.post('/auth/google-login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.post('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  sendOTP: (email) => api.post('/auth/send-otp', { email }),
  verifyOTP: (email, otp) => api.post('/auth/verify-otp', { email, otp })
};

export const batteryAPI = {
  getAll: () => api.get('/batteries'),
  create: (data) => api.post('/batteries', data),
  update: (id, data) => api.put(`/batteries/${id}`, data),
  delete: (id) => api.delete(`/batteries/${id}`)
};

export const orderAPI = {
  getAll: () => api.get('/orders'),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.put(`/orders/${id}`, { status }),
  delete: (id) => api.delete(`/orders/${id}`)
};

export const shopkeeperAPI = {
  getAll: () => api.get('/shopkeepers'),
  create: (data) => api.post('/shopkeepers', data),
  update: (id, data) => api.put(`/shopkeepers/${id}`, data),
  delete: (id) => api.delete(`/shopkeepers/${id}`)
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats')
};

export const configAPI = {
  get: () => api.get('/config/battery'),
  save: (config, counters) => api.post('/config/battery', { config, counters }),
  addItem: (type, item) => api.post(`/config/battery/${type}`, { item }),
  updateItem: (type, index, item) => api.put(`/config/battery/${type}/${index}`, { item }),
  deleteItem: (type, index) => api.delete(`/config/battery/${type}/${index}`)
};

export const inventoryAPI = {
  getAll: () => api.get('/inventory'),
  create: (data) => api.post('/inventory', data),
  update: (uid, data) => api.put(`/inventory/${uid}`, data),
  delete: (uid) => api.delete(`/inventory/${uid}`)
};

export const deviceAPI = {
  getAll: () => api.get('/devices'),
  getByUser: (userId) => api.get(`/devices/user/${userId}`),
  register: (data) => api.post('/devices/register', data),
  getByQRCode: (qrCode) => api.get(`/devices/qr/${qrCode}`),
  updateCommission: (id, data) => api.put(`/devices/${id}/commission`, data),
  delete: (id) => api.delete(`/devices/${id}`)
};

export const dispatchAPI = {
  getAll: () => api.get('/dispatch'),
  create: (data) => api.post('/dispatch', data),
  delete: (id) => api.delete(`/dispatch/${id}`)
};

export const cartAPI = {
  getAll: () => api.get('/cart'),
  save: (data) => api.post('/cart', data),
  delete: (id) => api.delete(`/cart/${id}`)
};

export const salesAPI = {
  getUsers: () => api.get('/sales/users'),
  createUser: (type, data) => api.post(`/sales/users/${type}`, data)
};

export const commissionAPI = {
  getSetup: () => api.get('/commissions/setup'),
  createSetup: (data) => api.post('/commissions/setup', data),
  deleteSetup: (id) => api.delete(`/commissions/setup/${id}`),
  getRecords: () => api.get('/commissions/records')
};

export const warrantyAPI = {
  getAll: () => api.get('/warranties'),
  create: (data) => api.post('/warranties', data),
  update: (uid, data) => api.put(`/warranties/${uid}`, data),
  delete: (uid) => api.delete(`/warranties/${uid}`)
};

export const notificationAPI = {
  getByUser: (userId) => api.get(`/notifications/user/${userId}`),
  create: (data) => api.post('/notifications', data),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  delete: (id) => api.delete(`/notifications/${id}`)
};

export default api;
