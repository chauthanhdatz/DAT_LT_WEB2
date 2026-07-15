import apiClient from '../../../services/apiClient';

export const eventAPI = {
  getAll: (params) => apiClient.get('/events', { params }),
  getById: (id) => apiClient.get(`/events/${id}`),
  create: (data) => apiClient.post('/events', data),
  update: (id, data) => apiClient.put(`/events/${id}`, data),
  delete: (id) => apiClient.delete(`/events/${id}`),
  registerEvent: (id) => apiClient.post(`/events/${id}/register`),
};