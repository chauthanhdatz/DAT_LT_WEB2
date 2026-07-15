import apiClient from '../../../services/apiClient';

export const medicalRecordAPI = {
  getAll: (params) => apiClient.get('/medical-records', { params }),
  getByAnimal: (animalId) => apiClient.get(`/medical-records/animal/${animalId}`),
  getById: (id) => apiClient.get(`/medical-records/${id}`),
  create: (data) => apiClient.post('/medical-records', data),
  update: (id, data) => apiClient.put(`/medical-records/${id}`, data),
  delete: (id) => apiClient.delete(`/medical-records/${id}`),
};