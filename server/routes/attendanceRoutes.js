const express = require('express');
const c = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect, authorize('admin', 'faculty'));

router.get('/my-sections', authorize('faculty'), c.mySections);
router.get('/sections/:sectionId/roster', c.roster);
router.get('/reports/low', c.lowAttendanceReport);
router.get('/students/:studentId/summary', c.studentSummary);
router.route('/').get(c.list).post(c.mark);
router.route('/:id').put(c.update).delete(c.remove);

module.exports = router;
