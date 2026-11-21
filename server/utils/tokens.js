const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { jwt: cfg } = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, cfg.accessSecret, { expiresIn: cfg.accessExpires });

const signRefreshToken = (user) =>
  jwt.sign({ sub: user._id.toString(), jti: crypto.randomUUID() }, cfg.refreshSecret, { expiresIn: cfg.refreshExpires });

const verifyAccessToken = (token) => jwt.verify(token, cfg.accessSecret);
const verifyRefreshToken = (token) => jwt.verify(token, cfg.refreshSecret);

// Only a SHA-256 hash of the refresh token is stored, never the token itself.
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken, hashToken };
