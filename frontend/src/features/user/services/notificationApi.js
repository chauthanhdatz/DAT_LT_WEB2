import apiClient from '../../../services/apiClient';

export const notificationAPI = {
  getMy: () => apiClient.get('/notifications'),
  getUnreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (id) => apiClient.put(`/notifications/${id}/read`),
};