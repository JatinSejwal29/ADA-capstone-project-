// Student self-service. The student is always taken from the access token,
// so a student can never read another student's records.
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Enrollment, Attendance, Announcement } = require('../models');
const access = require('../services/accessService');
const reportService = require('../services/reportService');
const attendanceService = require('../services/attendanceService');
const announcementService = require('../services/announcementService');
const { parsePagination, buildMeta, pick } = require('../utils/queryHelpers');

exports.profile = asyncHandler(async (req, res) => {
  const student = await access.getStudentProfile(req.user);
  sendSuccess(res, { data: { user: req.user, profile: student } });
});

// Students may edit only contact details.
exports.updateProfile = asyncHandler(async (req, res) => {
  const student = await access.getStudentProfile(req.user);
  student.set(pick(req.body, ['phone', 'address', 'dateOfBirth']));
  await student.save();
  sendSuccess(res, { message: 'Profile updated', data: student });
});

exports.courses = asyncHandler(async (req, res) => {
  const student = await access.getStudentProfile(req.user);
  const enrollments = await Enrollment.find({ student: student._id, status: 'enrolled' })
    .populate('course', 'code title credits department semester')
    .populate({ path: 'section', select: 'name academicYear room schedule faculty', populate: { path: 'faculty', select: 'user', populate: { path: 'user', select: 'name' } } });
  sendSuccess(res, { data: enrollments });
});

// GET /student/attendance?course=&status=&from=&to=&page=&limit=
exports.attendance = asyncHandler(async (req, res) => {
  const student = await access.getStudentProfile(req.user);
  const pagination = parsePagination(req.query);
  const filter = { student: student._id, ...pick(req.query, ['course', 'status']) };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = attendanceService.toDay(req.query.from, { allowFuture: true });
    if (req.query.to) filter.date.$lte = attendanceService.toDay(req.query.to, { allowFuture: true });
  }
  const [items, total] = await Promise.all([
    Attendance.find(filter).populate('course', 'code title').sort({ date: -1 }).skip(pagination.skip).limit(pagination.limit),
    Attendance.countDocuments(filter),
  ]);
  sendSuccess(res, { data: items, meta: buildMeta(pagination, total) });
});

exports.attendanceSummary = asyncHandler(async (req, res) => {
  const student = await access.getStudentProfile(req.user);
  const subjects = await reportService.studentSummary(student._id);
  sendSuccess(res, { data: { threshold: reportService.LOW_ATTENDANCE_THRESHOLD, overall: reportService.overallPercentage(subjects), subjects } });
});

exports.dashboard = asyncHandler(async (req, res) => {
  const student = await access.getStudentProfile(req.user);
  const [enrolledCourses, subjects, announcements] = await Promise.all([
    Enrollment.countDocuments({ student: student._id, status: 'enrolled' }),
    reportService.studentSummary(student._id),
    Announcement.find(await announcementService.visibilityFilter(req.user)).populate('author', 'name role').sort({ createdAt: -1 }).limit(5),
  ]);
  sendSuccess(res, {
    data: {
      student: { name: req.user.name, rollNumber: student.rollNumber, department: student.department, semester: student.semester },
      enrolledCourses,
      overallAttendance: reportService.overallPercentage(subjects),
      lowAttendanceSubjects: subjects.filter((s) => s.isLow),
      recentAnnouncements: announcements,
    },
  });
});
