const fs = require('fs');
const path = require('path');

const featuresDir = path.join(__dirname, 'src', 'features');

const createApiFile = (feature, name, content) => {
  const dir = path.join(featuresDir, feature, 'services');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.js`), content);
};

const imports = `import apiClient from '../../../services/apiClient';\n\n`;

createApiFile('auth', 'authApi', imports + `export const authAPI = {
  login: (data) => apiClient.post('/auth/login', data),
  register: (data) => apiClient.post('/auth/register', data),
  changePassword: (data) => apiClient.post('/auth/change-password', data),
};`);

createApiFile('shelter', 'shelterApi', imports + `export const shelterAPI = {
  register: (data) => apiClient.post('/shelters/register', data),
  getActive: (params) => apiClient.get('/shelters/active', { params }),
  getById: (id) => apiClient.get(\`/shelters/\${id}\`),
  getBySlug: (slug) => apiClient.get(\`/shelters/slug/\${slug}\`),
  getPending: (params) => apiClient.get('/shelters/admin/pending', { params }),
  approve: (id) => apiClient.put(\`/shelters/admin/\${id}/approve\`),
  suspend: (id) => apiClient.put(\`/shelters/admin/\${id}/suspend\`),
};`);

createApiFile('animal', 'animalApi', imports + `export const animalAPI = {
  getAll: (params) => apiClient.get('/animals', { params }),
  search: (params) => apiClient.get('/animals/search', { params }),
  getById: (id) => apiClient.get(\`/animals/\${id}\`),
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
  update: (id, data) => apiClient.put(\`/animals/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/animals/\${id}\`),
  uploadImages: (id, images) => {
    const formData = new FormData();
    images.forEach((img) => formData.append('images', img));
    return apiClient.post(\`/animals/\${id}/images\`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteImage: (imageId) => apiClient.delete(\`/animals/images/\${imageId}\`),
};`);

createApiFile('rescue', 'rescueApi', imports + `export const rescueAPI = {
  getAll: (params) => apiClient.get('/rescues', { params }),
  getById: (id) => apiClient.get(\`/rescues/\${id}\`),
  create: (data) => apiClient.post('/rescues', data),
  update: (id, data) => apiClient.put(\`/rescues/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/rescues/\${id}\`),
};`);

createApiFile('animal', 'medicalRecordApi', imports + `export const medicalRecordAPI = {
  getAll: (params) => apiClient.get('/medical-records', { params }),
  getByAnimal: (animalId) => apiClient.get(\`/medical-records/animal/\${animalId}\`),
  getById: (id) => apiClient.get(\`/medical-records/\${id}\`),
  create: (data) => apiClient.post('/medical-records', data),
  update: (id, data) => apiClient.put(\`/medical-records/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/medical-records/\${id}\`),
};`);

createApiFile('adoption', 'adoptionApi', imports + `export const adoptionAPI = {
  getAll: (params) => apiClient.get('/adoptions', { params }),
  getMy: () => apiClient.get('/adoptions/my'),
  getById: (id) => apiClient.get(\`/adoptions/\${id}\`),
  create: (data) => apiClient.post('/adoptions', data),
  approve: (id) => apiClient.put(\`/adoptions/\${id}/approve\`),
  reject: (id, reason) => apiClient.put(\`/adoptions/\${id}/reject\`, { reason }),
  delete: (id) => apiClient.delete(\`/adoptions/\${id}\`),
};`);

createApiFile('donation', 'donationApi', imports + `export const donationAPI = {
  getAll: (params) => apiClient.get('/donations', { params }),
  getMy: () => apiClient.get('/donations/my'),
  getById: (id) => apiClient.get(\`/donations/\${id}\`),
  create: (data) => apiClient.post('/donations', data),
  delete: (id) => apiClient.delete(\`/donations/\${id}\`),
};`);

createApiFile('user', 'userApi', imports + `export const userAPI = {
  getAll: (params) => apiClient.get('/users', { params }),
  getProfile: () => apiClient.get('/users/profile'),
  getById: (id) => apiClient.get(\`/users/\${id}\`),
  update: (id, data) => apiClient.put(\`/users/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/users/\${id}\`),
};`);

createApiFile('admin', 'employeeApi', imports + `export const employeeAPI = {
  getAll: (params) => apiClient.get('/employees', { params }),
  getById: (id) => apiClient.get(\`/employees/\${id}\`),
  create: (data) => apiClient.post('/employees', data),
  update: (id, data) => apiClient.put(\`/employees/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/employees/\${id}\`),
};`);

createApiFile('admin', 'volunteerApi', imports + `export const volunteerAPI = {
  getAll: (params) => apiClient.get('/volunteers', { params }),
  getById: (id) => apiClient.get(\`/volunteers/\${id}\`),
  create: (data) => apiClient.post('/volunteers', data),
  update: (id, data) => apiClient.put(\`/volunteers/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/volunteers/\${id}\`),
};`);

createApiFile('news', 'newsApi', imports + `export const newsAPI = {
  getAll: (params) => apiClient.get('/news', { params }),
  getPublished: (params) => apiClient.get('/news/published', { params }),
  getById: (id) => apiClient.get(\`/news/\${id}\`),
  create: (data) => apiClient.post('/news', data),
  update: (id, data) => apiClient.put(\`/news/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/news/\${id}\`),
};`);

createApiFile('event', 'eventApi', imports + `export const eventAPI = {
  getAll: (params) => apiClient.get('/events', { params }),
  getById: (id) => apiClient.get(\`/events/\${id}\`),
  create: (data) => apiClient.post('/events', data),
  update: (id, data) => apiClient.put(\`/events/\${id}\`, data),
  delete: (id) => apiClient.delete(\`/events/\${id}\`),
};`);

createApiFile('user', 'notificationApi', imports + `export const notificationAPI = {
  getMy: () => apiClient.get('/notifications'),
  getUnreadCount: () => apiClient.get('/notifications/unread-count'),
  markAsRead: (id) => apiClient.put(\`/notifications/\${id}/read\`),
};`);

createApiFile('admin', 'dashboardApi', imports + `export const dashboardAPI = {
  getStats: () => apiClient.get('/dashboard/stats'),
};`);

createApiFile('admin', 'configApi', imports + `export const configAPI = {
  getAll: () => apiClient.get('/configs'),
  getByKey: (key) => apiClient.get(\`/configs/\${key}\`),
  update: (key, data) => apiClient.put(\`/configs/\${key}\`, data),
};`);

const newApiFileContent = `import apiClient from './apiClient';

export { authAPI } from '../features/auth/services/authApi';
export { shelterAPI } from '../features/shelter/services/shelterApi';
export { animalAPI } from '../features/animal/services/animalApi';
export { medicalRecordAPI } from '../features/animal/services/medicalRecordApi';
export { rescueAPI } from '../features/rescue/services/rescueApi';
export { adoptionAPI } from '../features/adoption/services/adoptionApi';
export { donationAPI } from '../features/donation/services/donationApi';
export { userAPI } from '../features/user/services/userApi';
export { notificationAPI } from '../features/user/services/notificationApi';
export { employeeAPI } from '../features/admin/services/employeeApi';
export { volunteerAPI } from '../features/admin/services/volunteerApi';
export { dashboardAPI } from '../features/admin/services/dashboardApi';
export { configAPI } from '../features/admin/services/configApi';
export { newsAPI } from '../features/news/services/newsApi';
export { eventAPI } from '../features/event/services/eventApi';

export default apiClient;
`;

fs.writeFileSync(path.join(__dirname, 'src', 'services', 'api.js'), newApiFileContent);

console.log("Successfully split api.js");
