import apiClient from '../../../services/apiClient';

export const userAPI = {
  getAll: (params) => apiClient.get('/users', { params }),
  getProfile: () => apiClient.get('/users/profile'),
  getById: (id) => apiClient.get(`/users/${id}`),
  update: (id, data) => apiClient.put(`/users/${id}`, data),
  delete: (id) => apiClient.delete(`/users/${id}`),
};