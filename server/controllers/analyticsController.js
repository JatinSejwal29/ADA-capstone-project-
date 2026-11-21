const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const analytics = require('../services/analyticsService');
const access = require('../services/accessService');

exports.adminDashboard = asyncHandler(async (req, res) => sendSuccess(res, { data: await analytics.adminDashboard() }));

exports.facultyDashboard = asyncHandler(async (req, res) => {
  const faculty = await access.getFacultyProfile(req.user);
  sendSuccess(res, { data: await analytics.facultyDashboard(faculty._id) });
});

exports.enrollmentsByCourse = asyncHandler(async (req, res) => sendSuccess(res, { data: await analytics.enrollmentsByCourse() }));
exports.enrollmentsByDepartment = asyncHandler(async (req, res) => sendSuccess(res, { data: await analytics.enrollmentsByDepartment() }));
exports.attendanceByCourse = asyncHandler(async (req, res) => sendSuccess(res, { data: await analytics.attendanceByCourse() }));

// ?days=30 (1-365)
exports.attendanceTrend = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 365);
  sendSuccess(res, { data: await analytics.attendanceTrend(days), meta: { days } });
});
