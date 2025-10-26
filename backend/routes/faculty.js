const express = require('express');
const {
  getFacultySubjects,
  uploadSyllabus,
  getSubjectTopics,
  updateTopicProgress,
  getFacultyDashboard,
  getDailyUpdates
} = require('../controllers/facultyController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply auth and faculty authorization to all routes
router.use(auth);
router.use(authorize('faculty'));

router.get('/subjects', getFacultySubjects);
router.post('/upload-syllabus', uploadSyllabus);
router.get('/subjects/:subjectId/topics', getSubjectTopics);
router.put('/topics/progress', updateTopicProgress);
router.get('/dashboard', getFacultyDashboard);
router.get('/daily-updates', getDailyUpdates);

module.exports = router;