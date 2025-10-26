const express = require('express');
const {
  createYear,
  getYears,
  createSection,
  getSections,
  createSemester,
  getSemesters,
  updateSemester,
  deleteSemester,
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  getFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  assignFacultyToSubject,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  updateStudentYearSection,
  generateReport,
  downloadReport,
  getDashboardStats
} = require('../controllers/adminController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply auth and admin authorization to all routes
router.use(auth);
router.use(authorize('admin'));

// Year routes
router.post('/years', createYear);
router.get('/years', getYears);

// Section routes
router.post('/sections', createSection);
router.get('/sections', getSections);

// Semester routes
router.post('/semesters', createSemester);
router.get('/semesters', getSemesters);
router.put('/semesters/:id', updateSemester);
router.delete('/semesters/:id', deleteSemester);

// Subject routes
router.post('/subjects', createSubject);
router.get('/subjects', getSubjects);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Faculty routes
router.get('/faculty', getFaculty);
router.post('/faculty', createFaculty);
router.put('/faculty/:id', updateFaculty);
router.delete('/faculty/:id', deleteFaculty);
router.post('/assign-faculty', assignFacultyToSubject);

// Student routes
router.get('/students', getStudents);
router.post('/students', createStudent);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);
router.put('/students/:id/year-section', updateStudentYearSection);

// Reports routes
router.get('/reports/generate', generateReport);
router.get('/reports/download', downloadReport);

// Dashboard
router.get('/dashboard', getDashboardStats);

module.exports = router;