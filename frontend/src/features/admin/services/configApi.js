import apiClient from '../../../services/apiClient';

export const configAPI = {
  getAll: () => apiClient.get('/configs'),
  getByKey: (key) => apiClient.get(`/configs/${key}`),
  update: (key, data) => apiClient.put(`/configs/${key}`, data),
};