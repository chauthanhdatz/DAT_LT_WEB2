import apiClient from '../../../services/apiClient';

export const shelterAPI = {
  register: (data) => apiClient.post('/shelters/register', data),
  getActive: (params) => apiClient.get('/shelters/active', { params }),
  getById: (id) => apiClient.get(`/shelters/${id}`),
  getBySlug: (slug) => apiClient.get(`/shelters/slug/${slug}`),
  getPending: (params) => apiClient.get('/shelters/admin/pending', { params }),
  approve: (id) => apiClient.put(`/shelters/admin/${id}/approve`),
  suspend: (id) => apiClient.put(`/shelters/admin/${id}/suspend`),
};