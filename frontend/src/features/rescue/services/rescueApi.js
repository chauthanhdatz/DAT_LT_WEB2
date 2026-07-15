import apiClient from '../../../services/apiClient';

export const rescueAPI = {
  getAll: (params) => apiClient.get('/rescues', { params }),
  getById: (id) => apiClient.get(`/rescues/${id}`),
  report: (data) => apiClient.post('/rescues/report', data),
  create: (data) => apiClient.post('/rescues', data),
  update: (id, data) => apiClient.put(`/rescues/${id}`, data),
  delete: (id) => apiClient.delete(`/rescues/${id}`),
};