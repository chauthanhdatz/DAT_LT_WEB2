import apiClient from '../../../services/apiClient';

export const volunteerAPI = {
  getAll: (params) => apiClient.get('/volunteers', { params }),
  getById: (id) => apiClient.get(`/volunteers/${id}`),
  create: (data) => apiClient.post('/volunteers', data),
  update: (id, data) => apiClient.put(`/volunteers/${id}`, data),
  delete: (id) => apiClient.delete(`/volunteers/${id}`),
};