const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const authService = require('../services/authService');

exports.register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Registration successful', data });
});

exports.login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  sendSuccess(res, { message: 'Login successful', data });
});

exports.refresh = asyncHandler(async (req, res) => {
  const data = await authService.refresh(req.body.refreshToken);
  sendSuccess(res, { message: 'Token refreshed', data });
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user._id);
  sendSuccess(res, { message: 'Logged out' });
});

exports.me = asyncHandler(async (req, res) => {
  const profile = await authService.getProfile(req.user);
  sendSuccess(res, { data: { user: req.user, profile } });
});
