import apiClient from '../../../services/apiClient';

export const authAPI = {
  login: (data) => apiClient.post('/auth/login', data),
  register: (data) => apiClient.post('/auth/register', data),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
};