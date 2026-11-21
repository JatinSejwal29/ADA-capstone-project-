const { Server } = require('socket.io');
const { clientUrl } = require('../config/env');
const { verifyAccessToken } = require('../utils/tokens');
const { User, Student, Faculty, Enrollment, Section } = require('../models');
const logger = require('../utils/logger');

let io = null;

// Rooms: user:<userId>, role:<role>, section:<id>, course:<id>
const roomsForUser = async (user) => {
  const rooms = [`user:${user._id}`, `role:${user.role}`];
  if (user.role === 'student') {
    const student = await Student.findOne({ user: user._id });
    const enrollments = student ? await Enrollment.find({ student: student._id, status: 'enrolled' }) : [];
    enrollments.forEach((e) => rooms.push(`section:${e.section}`, `course:${e.course}`));
  } else if (user.role === 'faculty') {
    const faculty = await Faculty.findOne({ user: user._id });
    const sections = faculty ? await Section.find({ faculty: faculty._id }) : [];
    sections.forEach((s) => rooms.push(`section:${s._id}`, `course:${s.course}`));
  }
  return rooms;
};

const init = (httpServer) => {
  io = new Server(httpServer, { cors: { origin: clientUrl, credentials: true } });

  // Only users with a valid access token may connect.
  io.use(async (socket, next) => {
    try {
      const payload = verifyAccessToken(socket.handshake.auth?.token);
      const user = await User.findById(payload.sub);
      if (!user || !user.isActive) return next(new Error('Unauthorized'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', async (socket) => {
    socket.join(await roomsForUser(socket.user));
    logger.info(`Socket connected: ${socket.user.email}`);
    socket.on('disconnect', () => logger.info(`Socket disconnected: ${socket.user.email}`));
  });
  return io;
};

// Sends a "notification" event to one or more rooms (no-op when sockets are not running, e.g. tests).
const notify = (rooms, payload) => {
  if (!io) return;
  io.to(rooms).emit('notification', { ...payload, createdAt: new Date().toISOString() });
};

// Makes a user's live sockets join extra rooms (e.g. right after being enrolled).
const joinRooms = (userId, rooms) => {
  if (io) io.in(`user:${userId}`).socketsJoin(rooms);
};

module.exports = { init, notify, joinRooms };
