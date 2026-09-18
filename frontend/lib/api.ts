import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL 
  ? `${process.env.NEXT_PUBLIC_API_URL}/api` 
  : 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Request interceptor - token එක automatically add කරනවා
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Let the browser set Content-Type with boundary for FormData
    if (config.data instanceof FormData) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data: any) => api.post('/auth/register/', data),
  login: (data: any) => api.post('/auth/login/', data),
  logout: (refresh: string) => api.post('/auth/logout/', { refresh }),
  profile: () => api.get('/auth/profile/'),
};

// Properties APIs
export const propertiesAPI = {
  list: (params?: any) => api.get('/properties/', { params }),
  detail: (id: number) => api.get(`/properties/${id}/`),
  create: (data: any) => api.post('/properties/create/', data),
  uploadImages: (id: number, data: FormData) =>
    api.post(`/properties/${id}/images/`, data),
};

// Landlord APIs
export const landlordAPI = {
  getProfile: () => api.get('/landlord/profile/'),
  createProfile: (data: any) => api.post('/landlord/profile/', data),
  getProperties: () => api.get('/landlord/properties/'),
  uploadDocument: (data: FormData) =>
    api.post('/landlord/documents/', data),
  getDocuments: () => api.get('/landlord/documents/'),
};

// Matching APIs
export const matchingAPI = {
  getProfile: () => api.get('/matching/profile/'),
  createProfile: (data: any) => api.post('/matching/profile/', data),
  findMatches: () => api.get('/matching/find/'),
};

// Admin APIs
export const adminAPI = {
  getProperties: () => api.get('/admin-panel/properties/'),
  approveProperty: (id: number, action: string) =>
    api.patch(`/admin-panel/properties/${id}/action/`, { action }),
  getDocuments: () => api.get('/admin-panel/documents/'),
  approveDocument: (id: number, action: string) =>
    api.patch(`/admin-panel/documents/${id}/action/`, { action }),
  getUsers: () => api.get('/admin-panel/users/'),
  banUser: (id: number, action: string) =>
    api.patch(`/admin-panel/users/${id}/action/`, { action }),
  getLogs: () => api.get('/admin-panel/audit-logs/'),
};

// Messaging APIs
export const messagingAPI = {
  getConversations: () => api.get('/messaging/conversations/'),
  createConversation: (landlordId: number) => api.post('/messaging/conversations/', { landlord_id: landlordId }),
  getMessages: (id: number) => api.get(`/messaging/conversations/${id}/messages/`),
  sendMessage: (id: number, content: string) => api.post(`/messaging/conversations/${id}/send/`, { content }),
};

export default api;