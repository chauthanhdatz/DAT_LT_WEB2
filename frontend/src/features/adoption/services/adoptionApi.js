import apiClient from '../../../services/apiClient';

export const adoptionAPI = {
  getAll: (params) => apiClient.get('/adoptions', { params }),
  getMy: () => apiClient.get('/adoptions/my'),
  getById: (id) => apiClient.get(`/adoptions/${id}`),
  create: (data) => apiClient.post('/adoptions', data),
  approve: (id) => apiClient.put(`/adoptions/${id}/approve`),
  reject: (id, reason) => apiClient.put(`/adoptions/${id}/reject`, { reason }),
  delete: (id) => apiClient.delete(`/adoptions/${id}`),
};