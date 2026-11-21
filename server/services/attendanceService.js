const ApiError = require('../utils/ApiError');
const { Attendance, Enrollment } = require('../models');

// Normalize any date input to the start of that UTC day; rejects invalid or future dates.
const toDay = (input, { allowFuture = false } = {}) => {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) throw new ApiError(400, 'Invalid date');
  d.setUTCHours(0, 0, 0, 0);
  if (!allowFuture && d > new Date()) throw new ApiError(400, 'Attendance cannot be marked for a future date');
  return d;
};

// Marks attendance for many students of one section on one day.
const markBulk = async (section, date, records) => {
  const day = toDay(date);
  const studentIds = records.map((r) => String(r.student));
  if (new Set(studentIds).size !== studentIds.length) throw new ApiError(400, 'Duplicate students in request');

  // Only students actively enrolled in this section can be marked.
  const enrolled = await Enrollment.find({ section: section._id, status: 'enrolled', student: { $in: studentIds } }).distinct('student');
  const enrolledSet = new Set(enrolled.map(String));
  const notEnrolled = studentIds.filter((id) => !enrolledSet.has(id));
  if (notEnrolled.length) throw new ApiError(400, 'Some students are not enrolled in this section', notEnrolled);

  // Duplicate protection: refuse if any record already exists for that day.
  const existing = await Attendance.find({ section: section._id, date: day, student: { $in: studentIds } }).distinct('student');
  if (existing.length) throw new ApiError(409, 'Attendance already marked for some students on this date. Use update instead', existing);

  const docs = records.map((r) => ({
    student: r.student,
    section: section._id,
    course: section.course,
    markedBy: section.faculty,
    date: day,
    status: r.status,
    remarks: r.remarks,
  }));
  // insertMany runs schema validation; the unique index is the last line of defence against races.
  return Attendance.insertMany(docs);
};

module.exports = { toDay, markBulk };
