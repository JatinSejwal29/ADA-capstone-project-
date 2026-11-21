// MongoDB aggregation pipelines for attendance reports.
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const { Attendance } = require('../models');

const LOW_ATTENDANCE_THRESHOLD = 75;
const oid = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, `Invalid ID: ${id}`);
  return new mongoose.Types.ObjectId(String(id));
};

// A class counts as attended when the student was present or late.
const percentageStages = [
  { $addFields: { attended: { $add: ['$present', '$late'] } } },
  { $addFields: { percentage: { $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 1] } } },
];

const countGroup = (id) => ({
  $group: {
    _id: id,
    total: { $sum: 1 },
    present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
    late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
    absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
  },
});

// Pipeline 1: subject-wise attendance percentage for one student.
// sectionIds (optional) limits the data, e.g. to a faculty member's own sections.
const studentSummary = async (studentId, sectionIds) => {
  const match = { student: oid(studentId) };
  if (sectionIds) match.section = { $in: sectionIds };
  return Attendance.aggregate([
    { $match: match },
    countGroup('$course'),
    ...percentageStages,
    { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    {
      $project: {
        _id: 0,
        course: { _id: '$course._id', code: '$course.code', title: '$course.title' },
        total: 1, present: 1, late: 1, absent: 1, percentage: 1,
        isLow: { $lt: ['$percentage', LOW_ATTENDANCE_THRESHOLD] },
      },
    },
    { $sort: { 'course.code': 1 } },
  ]);
};

// Overall percentage across all subjects from a subject summary.
const overallPercentage = (summary) => {
  const total = summary.reduce((s, r) => s + r.total, 0);
  const attended = summary.reduce((s, r) => s + r.present + r.late, 0);
  return total ? Math.round((attended / total) * 1000) / 10 : null;
};

// Pipeline 2: students below the threshold per course.
// filters: { sectionIds, course, section, threshold }
const lowAttendance = async ({ sectionIds, course, section, threshold = LOW_ATTENDANCE_THRESHOLD }) => {
  const match = {};
  if (sectionIds) match.section = { $in: sectionIds };
  if (section) match.section = oid(section);
  if (course) match.course = oid(course);

  return Attendance.aggregate([
    { $match: match },
    countGroup({ student: '$student', course: '$course' }),
    ...percentageStages,
    { $match: { percentage: { $lt: Number(threshold) } } },
    { $lookup: { from: 'students', localField: '_id.student', foreignField: '_id', as: 'student' } },
    { $unwind: '$student' },
    { $lookup: { from: 'users', localField: 'student.user', foreignField: '_id', as: 'user' } },
    { $unwind: '$user' },
    { $lookup: { from: 'courses', localField: '_id.course', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    {
      $project: {
        _id: 0,
        student: { _id: '$student._id', rollNumber: '$student.rollNumber', name: '$user.name', email: '$user.email' },
        course: { _id: '$course._id', code: '$course.code', title: '$course.title' },
        total: 1, attended: 1, absent: 1, percentage: 1,
      },
    },
    { $sort: { percentage: 1 } },
  ]);
};

module.exports = { LOW_ATTENDANCE_THRESHOLD, studentSummary, overallPercentage, lowAttendance };
