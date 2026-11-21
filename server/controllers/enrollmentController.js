const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const events = require('../utils/events');
const { Enrollment, Section, Student } = require('../models');
const { parsePagination, buildMeta, pick } = require('../utils/queryHelpers');

const POPULATE = [
  { path: 'student', select: 'rollNumber department semester', populate: { path: 'user', select: 'name email' } },
  { path: 'section', select: 'name academicYear capacity' },
  { path: 'course', select: 'code title credits' },
];

// Enroll a student in a section. The course is taken from the section.
exports.create = asyncHandler(async (req, res) => {
  const [student, section] = await Promise.all([Student.findById(req.body.student), Section.findById(req.body.section)]);
  if (!student) throw new ApiError(404, 'Student not found');
  if (!section) throw new ApiError(404, 'Section not found');
  if (student.status !== 'active') throw new ApiError(400, 'Only active students can be enrolled');

  const enrolled = await Enrollment.countDocuments({ section: section._id, status: 'enrolled' });
  if (enrolled >= section.capacity) throw new ApiError(409, 'Section is full');

  // Unique index (student, section) returns 409 for duplicates.
  const enrollment = await Enrollment.create({ student: student._id, section: section._id, course: section.course });
  events.emit('enrollment:created', { enrollment });
  sendSuccess(res, { statusCode: 201, message: 'Student enrolled', data: await enrollment.populate(POPULATE) });
});

exports.list = asyncHandler(async (req, res) => {
  const pagination = parsePagination(req.query);
  const filter = pick(req.query, ['student', 'section', 'course', 'status']);
  const [items, total] = await Promise.all([
    Enrollment.find(filter).populate(POPULATE).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Enrollment.countDocuments(filter),
  ]);
  sendSuccess(res, { data: items, meta: buildMeta(pagination, total) });
});

exports.get = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id).populate(POPULATE);
  if (!enrollment) throw new ApiError(404, 'Enrollment not found');
  sendSuccess(res, { data: enrollment });
});

// Only the status can change (enrolled / dropped / completed).
exports.update = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) throw new ApiError(404, 'Enrollment not found');
  if (req.body.status === 'enrolled' && enrollment.status !== 'enrolled') {
    const section = await Section.findById(enrollment.section);
    const enrolled = await Enrollment.countDocuments({ section: enrollment.section, status: 'enrolled' });
    if (section && enrolled >= section.capacity) throw new ApiError(409, 'Section is full');
  }
  enrollment.status = req.body.status;
  await enrollment.save();
  sendSuccess(res, { message: 'Enrollment updated', data: await enrollment.populate(POPULATE) });
});

exports.remove = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new ApiError(404, 'Enrollment not found');
  sendSuccess(res, { message: 'Enrollment removed' });
});
