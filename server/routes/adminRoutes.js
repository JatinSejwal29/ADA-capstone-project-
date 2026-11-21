const express = require('express');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const student = require('../controllers/studentController');
const faculty = require('../controllers/facultyController');
const course = require('../controllers/courseController');
const section = require('../controllers/sectionController');
const enrollment = require('../controllers/enrollmentController');

const router = express.Router();
router.use(protect);

const account = {
  name: { required: true, type: 'string', min: 2 },
  email: { required: true, type: 'string', email: true },
  password: { required: true, type: 'string', min: 6 },
};
const admin = authorize('admin');

// Students (admin only)
router.route('/students')
  .get(admin, student.list)
  .post(admin, validate({ ...account, rollNumber: { required: true }, department: { required: true }, semester: { required: true, type: 'number' } }), student.create);
router.route('/students/:id').get(admin, student.get).put(admin, student.update).delete(admin, student.remove);

// Faculty (admin only)
router.route('/faculty')
  .get(admin, faculty.list)
  .post(admin, validate({ ...account, employeeId: { required: true }, department: { required: true } }), faculty.create);
router.get('/faculty/:id/assignments', admin, faculty.assignments);
router.route('/faculty/:id').get(admin, faculty.get).put(admin, faculty.update).delete(admin, faculty.remove);

// Courses (read: any logged-in user, write: admin)
router.route('/courses')
  .get(course.list)
  .post(admin, validate({ code: { required: true }, title: { required: true }, department: { required: true }, credits: { required: true, type: 'number' }, semester: { required: true, type: 'number' } }), course.create);
router.route('/courses/:id').get(course.get).put(admin, course.update).delete(admin, course.remove);

// Sections (admin only for now; faculty/student views come in later phases)
router.route('/sections')
  .get(admin, section.list)
  .post(admin, validate({ course: { required: true }, faculty: { required: true }, name: { required: true }, academicYear: { required: true }, capacity: { type: 'number' } }), section.create);
router.route('/sections/:id').get(admin, section.get).put(admin, section.update).delete(admin, section.remove);

// Enrollments (admin only)
router.route('/enrollments')
  .get(admin, enrollment.list)
  .post(admin, validate({ student: { required: true }, section: { required: true } }), enrollment.create);
router.route('/enrollments/:id')
  .get(admin, enrollment.get)
  .put(admin, validate({ status: { required: true, enum: ['enrolled', 'dropped', 'completed'] } }), enrollment.update)
  .delete(admin, enrollment.remove);

module.exports = router;
