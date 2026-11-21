// Dashboard statistics and report aggregation pipelines.
const { User, Student, Faculty, Course, Section, Enrollment, Attendance, Announcement } = require('../models');

const pct = (attended, total) => (total ? Math.round((attended / total) * 1000) / 10 : 0);
const startOfToday = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); return d; };

const adminDashboard = async () => {
  const today = startOfToday();
  const [students, faculty, courses, sections, enrollments, announcements, todayAtt] = await Promise.all([
    Student.countDocuments({ status: 'active' }),
    Faculty.countDocuments({ status: 'active' }),
    Course.countDocuments({ isActive: true }),
    Section.countDocuments(),
    Enrollment.countDocuments({ status: 'enrolled' }),
    Announcement.countDocuments(),
    Attendance.aggregate([
      { $match: { date: today } },
      { $group: { _id: null, total: { $sum: 1 }, attended: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } } } },
    ]),
  ]);
  const t = todayAtt[0] || { total: 0, attended: 0 };
  return { students, faculty, courses, sections, enrollments, announcements, todayAttendance: { marked: t.total, percentage: pct(t.attended, t.total) } };
};

// Pipeline: enrollments per course with seat usage.
const enrollmentsByCourse = () =>
  Enrollment.aggregate([
    { $match: { status: 'enrolled' } },
    { $group: { _id: '$course', enrolled: { $sum: 1 } } },
    { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    { $lookup: { from: 'sections', localField: '_id', foreignField: 'course', as: 'sections' } },
    { $project: { _id: 0, courseId: '$_id', code: '$course.code', title: '$course.title', enrolled: 1, capacity: { $sum: '$sections.capacity' } } },
    { $addFields: { fillRate: { $round: [{ $multiply: [{ $divide: ['$enrolled', '$capacity'] }, 100] }, 1] } } },
    { $sort: { enrolled: -1 } },
  ]);

// Pipeline: enrollments grouped by the student's department.
const enrollmentsByDepartment = () =>
  Enrollment.aggregate([
    { $match: { status: 'enrolled' } },
    { $lookup: { from: 'students', localField: 'student', foreignField: '_id', as: 'student' } },
    { $unwind: '$student' },
    { $group: { _id: '$student.department', enrollments: { $sum: 1 }, students: { $addToSet: '$student._id' } } },
    { $project: { _id: 0, department: '$_id', enrollments: 1, students: { $size: '$students' } } },
    { $sort: { enrollments: -1 } },
  ]);

// Pipeline: daily attendance percentage for the last N days.
const attendanceTrend = (days) => {
  const from = startOfToday();
  from.setUTCDate(from.getUTCDate() - (days - 1));
  return Attendance.aggregate([
    { $match: { date: { $gte: from } } },
    { $group: { _id: '$date', total: { $sum: 1 }, attended: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } } } },
    { $project: { _id: 0, date: { $dateToString: { format: '%Y-%m-%d', date: '$_id' } }, total: 1, percentage: { $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 1] } } },
    { $sort: { date: 1 } },
  ]);
};

// Pipeline: average attendance percentage per course.
const attendanceByCourse = () =>
  Attendance.aggregate([
    { $group: { _id: '$course', total: { $sum: 1 }, attended: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } } } },
    { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
    { $unwind: '$course' },
    { $project: { _id: 0, code: '$course.code', title: '$course.title', total: 1, percentage: { $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 1] } } },
    { $sort: { code: 1 } },
  ]);

const facultyDashboard = async (facultyId) => {
  const sections = await Section.find({ faculty: facultyId }).select('_id');
  const ids = sections.map((s) => s._id);
  const today = startOfToday();
  const [students, markedToday] = await Promise.all([
    Enrollment.distinct('student', { section: { $in: ids }, status: 'enrolled' }),
    Attendance.distinct('section', { section: { $in: ids }, date: today }),
  ]);
  return { sections: ids.length, students: students.length, sectionsMarkedToday: markedToday.length, sectionsPendingToday: ids.length - markedToday.length };
};

module.exports = { adminDashboard, enrollmentsByCourse, enrollmentsByDepartment, attendanceTrend, attendanceByCourse, facultyDashboard };
