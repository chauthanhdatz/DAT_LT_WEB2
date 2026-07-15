import apiClient from '../../../services/apiClient';

export const donationAPI = {
  getAll: (params) => apiClient.get('/donations', { params }),
  getMy: () => apiClient.get('/donations/my'),
  getById: (id) => apiClient.get(`/donations/${id}`),
  create: (data) => apiClient.post('/donations', data),
  delete: (id) => apiClient.delete(`/donations/${id}`),
};