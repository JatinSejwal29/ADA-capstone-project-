// Ownership checks used by faculty/student features.
const ApiError = require('../utils/ApiError');
const { Faculty, Student, Section } = require('../models');

const getFacultyProfile = async (user) => {
  const faculty = await Faculty.findOne({ user: user._id });
  if (!faculty) throw new ApiError(403, 'Faculty profile not found');
  return faculty;
};

const getStudentProfile = async (user) => {
  const student = await Student.findOne({ user: user._id });
  if (!student) throw new ApiError(403, 'Student profile not found');
  return student;
};

// Admin may manage any section; faculty only the sections assigned to them.
const getManageableSection = async (user, sectionId) => {
  const section = await Section.findById(sectionId);
  if (!section) throw new ApiError(404, 'Section not found');
  if (user.role === 'faculty') {
    const faculty = await getFacultyProfile(user);
    if (!section.faculty.equals(faculty._id)) throw new ApiError(403, 'You are not assigned to this section');
  }
  return section;
};

// Section ids a faculty member teaches.
const getFacultySectionIds = async (user) => {
  const faculty = await getFacultyProfile(user);
  return Section.find({ faculty: faculty._id }).distinct('_id');
};

module.exports = { getFacultyProfile, getStudentProfile, getManageableSection, getFacultySectionIds };
