const ApiError = require('../utils/ApiError');
const { Section, Enrollment } = require('../models');
const access = require('./accessService');

// Builds the Mongo filter of announcements a user is allowed to see.
const visibilityFilter = async (user) => {
  if (user.role === 'admin') return {};
  let sectionIds = [];
  let courseIds = [];

  if (user.role === 'student') {
    const student = await access.getStudentProfile(user);
    const enrollments = await Enrollment.find({ student: student._id, status: 'enrolled' }).select('section course');
    sectionIds = enrollments.map((e) => e.section);
    courseIds = enrollments.map((e) => e.course);
  } else {
    const faculty = await access.getFacultyProfile(user);
    const sections = await Section.find({ faculty: faculty._id }).select('course');
    sectionIds = sections.map((s) => s._id);
    courseIds = sections.map((s) => s.course);
  }
  return {
    $or: [
      { scope: 'university' },
      { scope: 'course', course: { $in: courseIds } },
      { scope: 'section', section: { $in: sectionIds } },
      { author: user._id },
    ],
  };
};

// Faculty may only post to courses/sections they teach; admin may post anywhere.
const assertCanPost = async (user, { scope, course, section }) => {
  if (user.role === 'admin') return;
  if (scope === 'university') throw new ApiError(403, 'Only admins can post university-wide announcements');
  const faculty = await access.getFacultyProfile(user);
  if (scope === 'section') {
    const sec = await Section.findById(section);
    if (!sec) throw new ApiError(404, 'Section not found');
    if (!sec.faculty.equals(faculty._id)) throw new ApiError(403, 'You are not assigned to this section');
  } else if (!(await Section.exists({ course, faculty: faculty._id }))) {
    throw new ApiError(403, 'You do not teach this course');
  }
};

module.exports = { visibilityFilter, assertCanPost };
