// Reacts to internal events: logs them and pushes real-time notifications via Socket.IO.
const events = require('../utils/events');
const logger = require('../utils/logger');
const { notify, joinRooms } = require('../sockets');
const { Student, Course } = require('../models');

const userIdsOf = async (studentIds) => (await Student.find({ _id: { $in: studentIds } }).select('user')).map((s) => String(s.user));

const register = () => {
  events.on('announcement:created', ({ announcement }) => {
    const { scope, course, section } = announcement;
    const rooms = scope === 'university' ? ['role:admin', 'role:faculty', 'role:student']
      : scope === 'course' ? [`course:${course._id || course}`, 'role:admin']
        : [`section:${section._id || section}`, 'role:admin'];
    logger.info(`Event announcement:created (${scope}) "${announcement.title}"`);
    notify(rooms, { type: 'announcement', title: announcement.title, message: announcement.message, data: { id: announcement._id, scope } });
  });

  events.on('attendance:marked', async ({ section, records }) => {
    try {
      logger.info(`Event attendance:marked section=${section._id} count=${records.length}`);
      const course = await Course.findById(section.course).select('code');
      const students = await Student.find({ _id: { $in: records.map((r) => r.student) } }).select('user');
      const userOf = Object.fromEntries(students.map((s) => [String(s._id), String(s.user)]));
      records.forEach((r) =>
        notify([`user:${userOf[String(r.student)]}`], {
          type: 'attendance',
          title: 'Attendance marked',
          message: `You were marked ${r.status} in ${course?.code || 'a course'}`,
          data: { status: r.status, date: r.date, course: section.course },
        })
      );
    } catch (err) {
      logger.error(`attendance:marked listener failed: ${err.message}`);
    }
  });

  events.on('attendance:updated', async ({ record }) => {
    try {
      logger.info(`Event attendance:updated record=${record._id}`);
      const [userId] = await userIdsOf([record.student]);
      notify([`user:${userId}`], {
        type: 'attendance',
        title: 'Attendance updated',
        message: `Your attendance was changed to ${record.status}`,
        data: { status: record.status, date: record.date, course: record.course },
      });
    } catch (err) {
      logger.error(`attendance:updated listener failed: ${err.message}`);
    }
  });

  events.on('enrollment:created', async ({ enrollment }) => {
    try {
      logger.info(`Event enrollment:created ${enrollment._id}`);
      const [userId] = await userIdsOf([enrollment.student]);
      joinRooms(userId, [`section:${enrollment.section}`, `course:${enrollment.course}`]);
      notify([`user:${userId}`], { type: 'enrollment', title: 'Enrolled', message: 'You have been enrolled in a new course section', data: { section: enrollment.section } });
    } catch (err) {
      logger.error(`enrollment:created listener failed: ${err.message}`);
    }
  });
};

module.exports = { register };
