const express = require('express');
const c = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/faculty-dashboard', authorize('faculty'), c.facultyDashboard);

// Admin-only reports
router.use(authorize('admin'));
router.get('/dashboard', c.adminDashboard);
router.get('/enrollments-by-course', c.enrollmentsByCourse);
router.get('/enrollments-by-department', c.enrollmentsByDepartment);
router.get('/attendance-by-course', c.attendanceByCourse);
router.get('/attendance-trend', c.attendanceTrend);

module.exports = router;
