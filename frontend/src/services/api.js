import apiClient from './apiClient';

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
export { fileAPI } from '../features/rescue/services/fileApi';

export default apiClient;
