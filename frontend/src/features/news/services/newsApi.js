import apiClient from '../../../services/apiClient';

export const newsAPI = {
  getAll: (params) => apiClient.get('/news', { params }),
  getPublished: (params) => apiClient.get('/news/published', { params }),
  getById: (id) => apiClient.get(`/news/${id}`),
  create: (data) => apiClient.post('/news', data),
  update: (id, data) => apiClient.put(`/news/${id}`, data),
  delete: (id) => apiClient.delete(`/news/${id}`),
};