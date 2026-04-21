import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-storage');
    if (token) {
      const { state } = JSON.parse(token);
      if (state?.accessToken) {
        config.headers.Authorization = `Bearer ${state.accessToken}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const token = localStorage.getItem('auth-storage');
        if (token) {
          const { state } = JSON.parse(token);
          const response = await axios.post('/api/auth/refresh', {
            refreshToken: state?.refreshToken,
          });

          const { accessToken, refreshToken } = response.data.data;

          localStorage.setItem(
            'auth-storage',
            JSON.stringify({
              state: {
                ...state,
                accessToken,
                refreshToken,
                isAuthenticated: true,
              },
            })
          );

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch {
        localStorage.removeItem('auth-storage');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
};

export const instanceService = {
  list: () => api.get('/instances'),
  get: (id) => api.get(`/instances/${id}`),
  create: (data) => api.post('/instances', data),
  update: (id, data) => api.put(`/instances/${id}`, data),
  delete: (id) => api.delete(`/instances/${id}`),
  connect: (id) => api.post(`/instances/${id}/connect`),
  disconnect: (id) => api.post(`/instances/${id}/disconnect`),
  getQR: (id) => api.get(`/instances/${id}/qr`),
  restart: (id) => api.post(`/instances/${id}/restart`),
  updateWebhook: (id, webhookUrl) => api.put(`/instances/${id}/webhook`, { webhookUrl }),
};

export const contactService = {
  list: (params) => api.get('/contacts', { params }),
  get: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post('/contacts', data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
  import: (data) => api.post('/contacts/import', data),
  bulkUpdate: (data) => api.post('/contacts/bulk', data),
};

export const messageService = {
  list: (params) => api.get('/messages', { params }),
  send: (data) => api.post('/messages/send', data),
  getConversation: (contactId, params) => api.get(`/messages/conversation/${contactId}`, { params }),
  getStats: (params) => api.get('/messages/stats', { params }),
};

export const promptService = {
  list: () => api.get('/prompts'),
  get: (id) => api.get(`/prompts/${id}`),
  create: (data) => api.post('/prompts', data),
  update: (id, data) => api.put(`/prompts/${id}`, data),
  delete: (id) => api.delete(`/prompts/${id}`),
  test: (id, data) => api.post(`/prompts/${id}/test`, data),
  getTemplates: () => api.post('/prompts/templates'),
};

export const workflowService = {
  list: () => api.get('/workflows'),
  get: (id) => api.get(`/workflows/${id}`),
  create: (data) => api.post('/workflows', data),
  update: (id, data) => api.put(`/workflows/${id}`, data),
  delete: (id) => api.delete(`/workflows/${id}`),
  test: (id, data) => api.post(`/workflows/${id}/test`, data),
  trigger: (id, data) => api.post(`/workflows/${id}/trigger`, data),
};

export const broadcastService = {
  list: (params) => api.get('/broadcasts', { params }),
  get: (id) => api.get(`/broadcasts/${id}`),
  create: (data) => api.post('/broadcasts', data),
  start: (id) => api.post(`/broadcasts/${id}/send`),
  pause: (id) => api.post(`/broadcasts/${id}/pause`),
  cancel: (id) => api.post(`/broadcasts/${id}/cancel`),
  delete: (id) => api.delete(`/broadcasts/${id}`),
  getProgress: (id) => api.get(`/broadcasts/${id}/progress`),
};

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getMessages: (params) => api.get('/analytics/messages', { params }),
  getContacts: (params) => api.get('/analytics/contacts', { params }),
  getAI: (params) => api.get('/analytics/ai', { params }),
};
