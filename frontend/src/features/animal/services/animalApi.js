import apiClient from '../../../services/apiClient';

export const animalAPI = {
  getAll: (params) => apiClient.get('/animals', { params }),
  search: (params) => apiClient.get('/animals/search', { params }),
  getById: (id) => apiClient.get(`/animals/${id}`),
  create: (animalData, images) => {
    const formData = new FormData();
    formData.append('animal', new Blob([JSON.stringify(animalData)], { type: 'application/json' }));
    if (images && images.length > 0) {
      images.forEach((img) => formData.append('images', img));
    }
    return apiClient.post('/animals', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  update: (id, data) => apiClient.put(`/animals/${id}`, data),
  delete: (id) => apiClient.delete(`/animals/${id}`),
  uploadImages: (id, images) => {
    const formData = new FormData();
    images.forEach((img) => formData.append('images', img));
    return apiClient.post(`/animals/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (imageId) => apiClient.delete(`/animals/images/${imageId}`),
};