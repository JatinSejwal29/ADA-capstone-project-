const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const profileService = require('../services/profileService');
const { Student, User, Enrollment, Attendance } = require('../models');

const FIELDS = ['rollNumber', 'department', 'semester', 'phone', 'dateOfBirth', 'address', 'status'];

exports.create = asyncHandler(async (req, res) => {
  const data = await profileService.create(Student, 'student', req.body, FIELDS);
  sendSuccess(res, { statusCode: 201, message: 'Student created', data });
});

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await profileService.list(Student, 'student', req.query, {
    filterFields: ['department', 'semester', 'status'],
    searchField: 'rollNumber',
  });
  sendSuccess(res, { data: items, meta });
});

exports.get = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: await profileService.getById(Student, req.params.id, 'Student') });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await profileService.update(Student, req.params.id, req.body, FIELDS, 'Student');
  sendSuccess(res, { message: 'Student updated', data });
});

// Deleting a student also removes their login, enrollments and attendance.
exports.remove = asyncHandler(async (req, res) => {
  const student = await profileService.getById(Student, req.params.id, 'Student');
  await Promise.all([
    Enrollment.deleteMany({ student: student._id }),
    Attendance.deleteMany({ student: student._id }),
    User.deleteOne({ _id: student.user._id }),
    student.deleteOne(),
  ]);
  sendSuccess(res, { message: 'Student deleted' });
});
