// Shared CRUD logic for Student and Faculty (both = User account + profile document).
const ApiError = require('../utils/ApiError');
const { User } = require('../models');
const { parsePagination, buildMeta, escapeRegex, pick } = require('../utils/queryHelpers');

const USER_FIELDS = ['name', 'email', 'isActive'];

const create = async (Model, role, body, profileFields) => {
  const user = await User.create({ name: body.name, email: body.email, password: body.password, role });
  try {
    const profile = await Model.create({ user: user._id, ...pick(body, profileFields) });
    return Model.findById(profile._id).populate('user');
  } catch (err) {
    await User.deleteOne({ _id: user._id }); // keep data consistent if the profile is invalid
    throw err;
  }
};

// options: { filterFields: [...], searchField: 'rollNumber' }
const list = async (Model, role, query, { filterFields, searchField }) => {
  const pagination = parsePagination(query);
  const filter = pick(query, filterFields);

  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    const users = await User.find({ role, $or: [{ name: rx }, { email: rx }] }).select('_id');
    filter.$or = [{ user: { $in: users.map((u) => u._id) } }, { [searchField]: rx }];
  }

  const [items, total] = await Promise.all([
    Model.find(filter).populate('user').sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Model.countDocuments(filter),
  ]);
  return { items, meta: buildMeta(pagination, total) };
};

const getById = async (Model, id, label) => {
  const doc = await Model.findById(id).populate('user');
  if (!doc) throw new ApiError(404, `${label} not found`);
  return doc;
};

const update = async (Model, id, body, profileFields, label) => {
  const profile = await Model.findById(id);
  if (!profile) throw new ApiError(404, `${label} not found`);
  const user = await User.findById(profile.user).select('+password');

  user.set(pick(body, USER_FIELDS));
  if (body.password) user.password = body.password; // hashed by the pre-save hook
  profile.set(pick(body, profileFields));

  // Validate both first so a failure cannot leave one half saved.
  await Promise.all([user.validate(), profile.validate()]);
  await user.save();
  await profile.save();
  return Model.findById(id).populate('user');
};

module.exports = { create, list, getById, update };
