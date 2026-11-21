const express = require('express');
const c = require('../controllers/authController');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/register',
  validate({
    name: { required: true, type: 'string', min: 2 },
    email: { required: true, type: 'string', email: true },
    password: { required: true, type: 'string', min: 6 },
    rollNumber: { required: true, type: 'string' },
    department: { required: true, type: 'string' },
    semester: { required: true, type: 'number' },
  }),
  c.register
);
router.post('/login', validate({ email: { required: true, type: 'string' }, password: { required: true, type: 'string' } }), c.login);
router.post('/refresh', validate({ refreshToken: { required: true, type: 'string' } }), c.refresh);
router.post('/logout', protect, c.logout);
router.get('/me', protect, c.me);

module.exports = router;
