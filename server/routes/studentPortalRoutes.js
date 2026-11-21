const express = require('express');
const c = require('../controllers/studentPortalController');
const { protect, authorize } = require('../middleware/auth');

// Student-only endpoints: /api/student/*
const router = express.Router();
router.use(protect, authorize('student'));

router.get('/dashboard', c.dashboard);
router.route('/profile').get(c.profile).put(c.updateProfile);
router.get('/courses', c.courses);
router.get('/attendance', c.attendance);
router.get('/attendance/summary', c.attendanceSummary);

module.exports = router;
