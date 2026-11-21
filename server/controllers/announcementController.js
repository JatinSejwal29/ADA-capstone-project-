const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Announcement, Section, Course } = require('../models');
const events = require('../utils/events');
const service = require('../services/announcementService');
const { parsePagination, buildMeta, pick } = require('../utils/queryHelpers');

const POPULATE = [
  { path: 'author', select: 'name role' },
  { path: 'course', select: 'code title' },
  { path: 'section', select: 'name academicYear' },
];

exports.create = asyncHandler(async (req, res) => {
  const body = pick(req.body, ['title', 'message', 'scope', 'course', 'section']);
  body.scope = body.scope || 'university';
  if (body.scope === 'course' && !body.course) throw new ApiError(400, 'Course is required for course announcements');
  if (body.scope === 'section' && !body.section) throw new ApiError(400, 'Section is required for section announcements');
  if (body.scope === 'course' && !(await Course.exists({ _id: body.course }))) throw new ApiError(404, 'Course not found');
  // A section announcement also records its course.
  if (body.scope === 'section' && body.section) {
    const sec = await Section.findById(body.section);
    if (!sec) throw new ApiError(404, 'Section not found');
    body.course = sec.course;
  }
  await service.assertCanPost(req.user, body);
  const announcement = await Announcement.create({ ...body, author: req.user._id, authorRole: req.user.role });
  await announcement.populate(POPULATE);
  events.emit('announcement:created', { announcement });
  sendSuccess(res, { statusCode: 201, message: 'Announcement published', data: announcement });
});

// Lists only the announcements the current user may see.
exports.list = asyncHandler(async (req, res) => {
  const pagination = parsePagination(req.query);
  const filter = await service.visibilityFilter(req.user);
  if (req.query.scope) filter.scope = req.query.scope;
  const [items, total] = await Promise.all([
    Announcement.find(filter).populate(POPULATE).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Announcement.countDocuments(filter),
  ]);
  sendSuccess(res, { data: items, meta: buildMeta(pagination, total) });
});

exports.get = asyncHandler(async (req, res) => {
  const filter = { $and: [{ _id: req.params.id }, await service.visibilityFilter(req.user)] };
  const item = await Announcement.findOne(filter).populate(POPULATE);
  if (!item) throw new ApiError(404, 'Announcement not found');
  sendSuccess(res, { data: item });
});

const findEditable = async (req) => {
  const item = await Announcement.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Announcement not found');
  if (req.user.role !== 'admin' && !item.author.equals(req.user._id)) throw new ApiError(403, 'You can only modify your own announcements');
  return item;
};

exports.update = asyncHandler(async (req, res) => {
  const item = await findEditable(req);
  item.set(pick(req.body, ['title', 'message'])); // scope/target cannot change after publishing
  await item.save();
  sendSuccess(res, { message: 'Announcement updated', data: await item.populate(POPULATE) });
});

exports.remove = asyncHandler(async (req, res) => {
  const item = await findEditable(req);
  await item.deleteOne();
  sendSuccess(res, { message: 'Announcement deleted' });
});
