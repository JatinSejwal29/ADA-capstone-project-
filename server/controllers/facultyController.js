const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const profileService = require('../services/profileService');
const { Faculty, User, Section } = require('../models');

const FIELDS = ['employeeId', 'department', 'designation', 'phone', 'status'];

exports.create = asyncHandler(async (req, res) => {
  const data = await profileService.create(Faculty, 'faculty', req.body, FIELDS);
  sendSuccess(res, { statusCode: 201, message: 'Faculty created', data });
});

exports.list = asyncHandler(async (req, res) => {
  const { items, meta } = await profileService.list(Faculty, 'faculty', req.query, {
    filterFields: ['department', 'designation', 'status'],
    searchField: 'employeeId',
  });
  sendSuccess(res, { data: items, meta });
});

exports.get = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: await profileService.getById(Faculty, req.params.id, 'Faculty') });
});

exports.update = asyncHandler(async (req, res) => {
  const data = await profileService.update(Faculty, req.params.id, req.body, FIELDS, 'Faculty');
  sendSuccess(res, { message: 'Faculty updated', data });
});

// Course assignments = sections taught by this faculty member.
exports.assignments = asyncHandler(async (req, res) => {
  const faculty = await profileService.getById(Faculty, req.params.id, 'Faculty');
  const sections = await Section.find({ faculty: faculty._id }).populate('course', 'code title credits');
  sendSuccess(res, { data: sections });
});

exports.remove = asyncHandler(async (req, res) => {
  const faculty = await profileService.getById(Faculty, req.params.id, 'Faculty');
  if (await Section.exists({ faculty: faculty._id })) {
    throw new ApiError(409, 'Faculty is assigned to sections. Reassign them before deleting');
  }
  await Promise.all([User.deleteOne({ _id: faculty.user._id }), faculty.deleteOne()]);
  sendSuccess(res, { message: 'Faculty deleted' });
});
