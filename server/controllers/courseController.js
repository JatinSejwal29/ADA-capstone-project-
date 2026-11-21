const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Course, Section } = require('../models');
const { parsePagination, buildMeta, escapeRegex, pick } = require('../utils/queryHelpers');

const FIELDS = ['code', 'title', 'description', 'department', 'credits', 'semester', 'isActive'];

exports.create = asyncHandler(async (req, res) => {
  const course = await Course.create(pick(req.body, FIELDS));
  sendSuccess(res, { statusCode: 201, message: 'Course created', data: course });
});

// Any logged-in user may browse courses; supports ?q=&department=&semester=&isActive=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const pagination = parsePagination(req.query);
  const filter = pick(req.query, ['department', 'semester', 'isActive']);
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ code: rx }, { title: rx }];
  }
  const [items, total] = await Promise.all([
    Course.find(filter).sort({ code: 1 }).skip(pagination.skip).limit(pagination.limit),
    Course.countDocuments(filter),
  ]);
  sendSuccess(res, { data: items, meta: buildMeta(pagination, total) });
});

exports.get = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');
  sendSuccess(res, { data: course });
});

exports.update = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');
  course.set(pick(req.body, FIELDS));
  await course.save();
  sendSuccess(res, { message: 'Course updated', data: course });
});

exports.remove = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');
  if (await Section.exists({ course: course._id })) throw new ApiError(409, 'Course has sections. Delete them first');
  await course.deleteOne();
  sendSuccess(res, { message: 'Course deleted' });
});
