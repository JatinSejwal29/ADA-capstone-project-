// Single import point for all models.
module.exports = {
  User: require('./User'),
  Student: require('./Student'),
  Faculty: require('./Faculty'),
  Course: require('./Course'),
  Section: require('./Section'),
  Enrollment: require('./Enrollment'),
  Attendance: require('./Attendance'),
  Announcement: require('./Announcement'),
};
