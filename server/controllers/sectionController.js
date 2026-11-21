const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Section, Course, Faculty, Enrollment } = require('../models');
const { parsePagination, buildMeta, pick } = require('../utils/queryHelpers');

const FIELDS = ['course', 'faculty', 'name', 'academicYear', 'capacity', 'room', 'schedule'];
const POPULATE = [
  { path: 'course', select: 'code title credits department' },
  { path: 'faculty', populate: { path: 'user', select: 'name email' }, select: 'employeeId department user' },
];

const ensureRefsExist = async ({ course, faculty }) => {
  if (course && !(await Course.exists({ _id: course }))) throw new ApiError(404, 'Course not found');
  if (faculty && !(await Faculty.exists({ _id: faculty }))) throw new ApiError(404, 'Faculty not found');
};

exports.create = asyncHandler(async (req, res) => {
  await ensureRefsExist(req.body);
  const section = await Section.create(pick(req.body, FIELDS));
  sendSuccess(res, { statusCode: 201, message: 'Section created', data: await section.populate(POPULATE) });
});

exports.list = asyncHandler(async (req, res) => {
  const pagination = parsePagination(req.query);
  const filter = pick(req.query, ['course', 'faculty', 'academicYear']);
  const [items, total] = await Promise.all([
    Section.find(filter).populate(POPULATE).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Section.countDocuments(filter),
  ]);
  sendSuccess(res, { data: items, meta: buildMeta(pagination, total) });
});

exports.get = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id).populate(POPULATE);
  if (!section) throw new ApiError(404, 'Section not found');
  const enrolled = await Enrollment.countDocuments({ section: section._id, status: 'enrolled' });
  sendSuccess(res, { data: { ...section.toObject(), enrolledCount: enrolled } });
});

exports.update = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id);
  if (!section) throw new ApiError(404, 'Section not found');
  await ensureRefsExist(req.body);
  if (req.body.capacity !== undefined) {
    const enrolled = await Enrollment.countDocuments({ section: section._id, status: 'enrolled' });
    if (req.body.capacity < enrolled) throw new ApiError(400, `Capacity cannot be below current enrollment (${enrolled})`);
  }
  section.set(pick(req.body, FIELDS));
  await section.save();
  sendSuccess(res, { message: 'Section updated', data: await section.populate(POPULATE) });
});

exports.remove = asyncHandler(async (req, res) => {
  const section = await Section.findById(req.params.id);
  if (!section) throw new ApiError(404, 'Section not found');
  if (await Enrollment.exists({ section: section._id })) throw new ApiError(409, 'Section has enrollments. Remove them first');
  await section.deleteOne();
  sendSuccess(res, { message: 'Section deleted' });
});
