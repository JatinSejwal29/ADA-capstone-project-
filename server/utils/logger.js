// Minimal timestamped console logger (no extra dependency needed).
const format = (level, message) => `[${new Date().toISOString()}] ${level.toUpperCase()}: ${message}`;

module.exports = {
  info: (msg) => console.log(format('info', msg)),
  warn: (msg) => console.warn(format('warn', msg)),
  error: (msg) => console.error(format('error', msg)),
};
