const express = require('express');
const c = require('../controllers/announcementController');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// Everyone can read what is visible to them; admin/faculty publish.
router.get('/', c.list);
router.get('/:id', c.get);
router.post(
  '/',
  authorize('admin', 'faculty'),
  validate({
    title: { required: true, type: 'string' },
    message: { required: true, type: 'string' },
    scope: { enum: ['university', 'course', 'section'] },
  }),
  c.create
);
router.put('/:id', authorize('admin', 'faculty'), c.update);
router.delete('/:id', authorize('admin', 'faculty'), c.remove);

module.exports = router;
