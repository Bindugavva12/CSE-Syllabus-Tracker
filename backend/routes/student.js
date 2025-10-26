const express = require('express');
const {
  getStudentSubjects,
  getSubjectProgress,
  getStudentDashboard,
  getExamPreparation
} = require('../controllers/studentController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply auth and student authorization to all routes
router.use(auth);
router.use(authorize('student'));

router.get('/subjects', getStudentSubjects);
router.get('/subjects/:subjectId/progress', getSubjectProgress);
router.get('/dashboard', getStudentDashboard);
router.get('/exam-preparation', getExamPreparation);

module.exports = router;