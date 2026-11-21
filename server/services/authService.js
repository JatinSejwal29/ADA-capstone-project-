const ApiError = require('../utils/ApiError');
const { User, Student, Faculty } = require('../models');
const { signAccessToken, signRefreshToken, verifyRefreshToken, hashToken } = require('../utils/tokens');

// Issues a token pair and stores the refresh token hash (rotation: one active refresh token per user).
const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(refreshToken) });
  return { accessToken, refreshToken };
};

// Returns the Student / Faculty profile for a user (null for admins).
const getProfile = async (user) => {
  if (user.role === 'student') return Student.findOne({ user: user._id });
  if (user.role === 'faculty') return Faculty.findOne({ user: user._id });
  return null;
};

// Public self-registration is for students only; faculty/admin are created by an admin.
const register = async ({ name, email, password, rollNumber, department, semester }) => {
  const user = await User.create({ name, email, password, role: 'student' });
  try {
    await Student.create({ user: user._id, rollNumber, department, semester });
  } catch (err) {
    await User.deleteOne({ _id: user._id }); // roll back the account if the profile is invalid
    throw err;
  }
  const tokens = await issueTokens(user);
  return { user, profile: await getProfile(user), ...tokens };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated');
  const tokens = await issueTokens(user);
  return { user, profile: await getProfile(user), ...tokens };
};

const refresh = async (refreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || !user.isActive || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, 'Refresh token is no longer valid');
  }
  return issueTokens(user);
};

const logout = (userId) => User.updateOne({ _id: userId }, { $unset: { refreshTokenHash: 1 } });

module.exports = { register, login, refresh, logout, getProfile };
