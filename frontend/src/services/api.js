import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

axios.defaults.baseURL = API_BASE_URL;

// Add auth token to requests
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle auth errors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url?.includes('/login')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Admin API
export const adminAPI = {
  getDashboard: () => axios.get('/api/admin/dashboard'),
  
  // Years
  getYears: () => axios.get('/api/admin/years'),
  createYear: (data) => axios.post('/api/admin/years', data),
  
  // Sections
  getSections: () => axios.get('/api/admin/sections'),
  createSection: (data) => axios.post('/api/admin/sections', data),
  
  // Semesters
  getSemesters: () => axios.get('/api/admin/semesters'),
  createSemester: (data) => axios.post('/api/admin/semesters', data),
  updateSemester: (id, data) => axios.put(`/api/admin/semesters/${id}`, data),
  deleteSemester: (id) => axios.delete(`/api/admin/semesters/${id}`),
  
  // Subjects
  getSubjects: () => axios.get('/api/admin/subjects'),
  createSubject: (data) => axios.post('/api/admin/subjects', data),
  updateSubject: (id, data) => axios.put(`/api/admin/subjects/${id}`, data),
  deleteSubject: (id) => axios.delete(`/api/admin/subjects/${id}`),
  
  // Faculty
  getFaculty: () => axios.get('/api/admin/faculty'),
  createFaculty: (data) => axios.post('/api/admin/faculty', data),
  updateFaculty: (id, data) => axios.put(`/api/admin/faculty/${id}`, data),
  deleteFaculty: (id) => axios.delete(`/api/admin/faculty/${id}`),
  assignFaculty: (data) => axios.post('/api/admin/assign-faculty', data),
  
  // Students
  getStudents: () => axios.get('/api/admin/students'),
  createStudent: (data) => axios.post('/api/admin/students', data),
  updateStudent: (id, data) => axios.put(`/api/admin/students/${id}`, data),
  deleteStudent: (id) => axios.delete(`/api/admin/students/${id}`),
  updateStudentYearSection: (id, data) => axios.put(`/api/admin/students/${id}/year-section`, data),
  
  // Reports
  generateReport: (params) => axios.get('/api/admin/reports/generate', { params }),
  downloadReport: (params) => axios.get('/api/admin/reports/download', { params, responseType: 'blob' })
};

// Faculty API
export const facultyAPI = {
  getDashboard: () => axios.get('/api/faculty/dashboard'),
  getSubjects: () => axios.get('/api/faculty/subjects'),
  uploadSyllabus: (data) => axios.post('/api/faculty/upload-syllabus', data),
  getSubjectTopics: (subjectId) => axios.get(`/api/faculty/subjects/${subjectId}/topics`),
  updateTopicProgress: (data) => axios.put('/api/faculty/topics/progress', data),
  getDailyUpdates: (params) => axios.get('/api/faculty/daily-updates', { params })
};

// Student API
export const studentAPI = {
  getDashboard: () => axios.get('/api/student/dashboard'),
  getSubjects: () => axios.get('/api/student/subjects'),
  getSubjectProgress: (subjectId) => axios.get(`/api/student/subjects/${subjectId}/progress`),
  getExamPreparation: () => axios.get('/api/student/exam-preparation')
};

// Auth API
export const authAPI = {
  login: (data) => axios.post('/api/auth/login', data),
  register: (data) => axios.post('/api/auth/register', data),
  getProfile: () => axios.get('/api/auth/profile')
};

// Notifications API
export const notificationAPI = {
  getNotifications: () => axios.get('/api/notifications'),
  markAsRead: (id) => axios.put(`/api/notifications/${id}/read`),
  markAllAsRead: () => axios.put('/api/notifications/mark-all-read')
};

export default axios;