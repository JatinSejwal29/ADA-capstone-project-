const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Attendance, Enrollment, Section } = require('../models');
const access = require('../services/accessService');
const attendanceService = require('../services/attendanceService');
const events = require('../utils/events');
const reportService = require('../services/reportService');
const { parsePagination, buildMeta, pick } = require('../utils/queryHelpers');

const STATUSES = ['present', 'absent', 'late'];
const POPULATE = [
  { path: 'student', select: 'rollNumber', populate: { path: 'user', select: 'name' } },
  { path: 'course', select: 'code title' },
  { path: 'section', select: 'name academicYear' },
];

// GET /attendance/my-sections - sections assigned to the logged-in faculty.
exports.mySections = asyncHandler(async (req, res) => {
  const faculty = await access.getFacultyProfile(req.user);
  const sections = await Section.find({ faculty: faculty._id }).populate('course', 'code title credits');
  const counts = await Enrollment.aggregate([
    { $match: { section: { $in: sections.map((s) => s._id) }, status: 'enrolled' } },
    { $group: { _id: '$section', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  sendSuccess(res, { data: sections.map((s) => ({ ...s.toObject(), enrolledCount: countMap[String(s._id)] || 0 })) });
});

// GET /attendance/sections/:sectionId/roster?date= - enrolled students with their status for that day.
exports.roster = asyncHandler(async (req, res) => {
  const section = await access.getManageableSection(req.user, req.params.sectionId);
  const day = attendanceService.toDay(req.query.date || new Date());
  const [enrollments, marked] = await Promise.all([
    Enrollment.find({ section: section._id, status: 'enrolled' }).populate({ path: 'student', select: 'rollNumber', populate: { path: 'user', select: 'name' } }),
    Attendance.find({ section: section._id, date: day }),
  ]);
  const byStudent = Object.fromEntries(marked.map((a) => [String(a.student), a]));
  const data = enrollments.map((e) => ({
    student: e.student,
    attendanceId: byStudent[String(e.student._id)]?._id || null,
    status: byStudent[String(e.student._id)]?.status || null,
    remarks: byStudent[String(e.student._id)]?.remarks || '',
  }));
  sendSuccess(res, { data: { section: section._id, date: day, students: data } });
});

// POST /attendance - { section, date, records: [{ student, status, remarks }] }
exports.mark = asyncHandler(async (req, res) => {
  const { section: sectionId, date, records } = req.body;
  if (!Array.isArray(records) || records.length === 0) throw new ApiError(400, 'records must be a non-empty array');
  const bad = records.filter((r) => !r.student || !STATUSES.includes(r.status));
  if (bad.length) throw new ApiError(400, `Each record needs a student and a status (${STATUSES.join('/')})`);

  const section = await access.getManageableSection(req.user, sectionId);
  const saved = await attendanceService.markBulk(section, date, records);
  events.emit('attendance:marked', { section, records: saved });
  sendSuccess(res, { statusCode: 201, message: `Attendance marked for ${saved.length} students`, data: saved });
});

// GET /attendance - filters: section, course, student, status, date, from, to. Faculty see only their sections.
exports.list = asyncHandler(async (req, res) => {
  const pagination = parsePagination(req.query);
  const filter = pick(req.query, ['section', 'course', 'student', 'status']);

  if (req.user.role === 'faculty') {
    const ids = await access.getFacultySectionIds(req.user);
    if (filter.section && !ids.some((id) => id.equals(filter.section))) throw new ApiError(403, 'You are not assigned to this section');
    if (!filter.section) filter.section = { $in: ids };
  }
  if (req.query.date) filter.date = attendanceService.toDay(req.query.date, { allowFuture: true });
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = attendanceService.toDay(req.query.from, { allowFuture: true });
    if (req.query.to) filter.date.$lte = attendanceService.toDay(req.query.to, { allowFuture: true });
  }

  const [items, total] = await Promise.all([
    Attendance.find(filter).populate(POPULATE).sort({ date: -1 }).skip(pagination.skip).limit(pagination.limit),
    Attendance.countDocuments(filter),
  ]);
  sendSuccess(res, { data: items, meta: buildMeta(pagination, total) });
});

const findOwned = async (req) => {
  const record = await Attendance.findById(req.params.id);
  if (!record) throw new ApiError(404, 'Attendance record not found');
  await access.getManageableSection(req.user, record.section); // enforces faculty ownership
  return record;
};

// PUT /attendance/:id - change status/remarks
exports.update = asyncHandler(async (req, res) => {
  const record = await findOwned(req);
  if (req.body.status !== undefined && !STATUSES.includes(req.body.status)) throw new ApiError(400, `status must be one of: ${STATUSES.join(', ')}`);
  record.set(pick(req.body, ['status', 'remarks']));
  await record.save();
  events.emit('attendance:updated', { record });
  sendSuccess(res, { message: 'Attendance updated', data: await record.populate(POPULATE) });
});

exports.remove = asyncHandler(async (req, res) => {
  const record = await findOwned(req);
  await record.deleteOne();
  sendSuccess(res, { message: 'Attendance record deleted' });
});

// Faculty are limited to their own sections; admin sees everything.
const scopeSections = async (user) => (user.role === 'faculty' ? access.getFacultySectionIds(user) : undefined);

// GET /attendance/reports/low?threshold=75&course=&section=
exports.lowAttendanceReport = asyncHandler(async (req, res) => {
  const sectionIds = await scopeSections(req.user);
  if (req.query.section && sectionIds && !sectionIds.some((id) => id.equals(req.query.section))) {
    throw new ApiError(403, 'You are not assigned to this section');
  }
  const rawThreshold = req.query.threshold !== undefined ? Number(req.query.threshold) : reportService.LOW_ATTENDANCE_THRESHOLD;
  if (Number.isNaN(rawThreshold) || rawThreshold < 1 || rawThreshold > 100) {
    throw new ApiError(400, 'threshold must be a number between 1 and 100');
  }
  const data = await reportService.lowAttendance({ sectionIds, ...pick(req.query, ['course', 'section']), threshold: rawThreshold });
  sendSuccess(res, { data, meta: { threshold: rawThreshold, count: data.length } });
});

// GET /attendance/students/:studentId/summary - subject-wise percentages for one student.
exports.studentSummary = asyncHandler(async (req, res) => {
  const subjects = await reportService.studentSummary(req.params.studentId, await scopeSections(req.user));
  sendSuccess(res, { data: { overall: reportService.overallPercentage(subjects), subjects } });
});
