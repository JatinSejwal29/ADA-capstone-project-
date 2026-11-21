const express = require('express');
const { getHealth } = require('../controllers/healthController');

// Central router: feature routers are mounted here as phases are added.
const router = express.Router();

router.get('/health', getHealth);
router.use('/auth', require('./authRoutes'));
router.use('/analytics', require('./analyticsRoutes'));
router.use('/student', require('./studentPortalRoutes'));
router.use('/attendance', require('./attendanceRoutes'));
router.use('/announcements', require('./announcementRoutes'));
router.use('/', require('./adminRoutes'));

module.exports = router;
