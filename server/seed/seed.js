// Fills the database with demo data. WARNING: wipes all collections first.
// Usage: npm run seed   (demo password comes from SEED_PASSWORD, default "Password@123")
require('../config/env');
const mongoose = require('mongoose');
const { User, Student, Faculty, Course, Section, Enrollment, Attendance, Announcement } = require('../models');

const PASSWORD = process.env.SEED_PASSWORD || 'Password@123';
const ACADEMIC_YEAR = '2025-2026';

// Small deterministic random generator so the demo data is the same on every run.
let seedValue = 42;
const random = () => ((seedValue = (seedValue * 16807) % 2147483647) / 2147483647);

const makeUser = (name, email, role) => User.create({ name, email, password: PASSWORD, role });

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Student, Faculty, Course, Section, Enrollment, Attendance, Announcement].map((m) => m.deleteMany({})));

  const admin = await makeUser('Campus Admin', 'admin@campus.edu', 'admin');

  const facultyData = [
    ['Dr. Anita Sharma', 'anita.sharma@campus.edu', 'F001', 'Computer Science', 'Professor'],
    ['Dr. Rohan Mehta', 'rohan.mehta@campus.edu', 'F002', 'Computer Science', 'Associate Professor'],
    ['Dr. Priya Nair', 'priya.nair@campus.edu', 'F003', 'Electrical Engineering', 'Assistant Professor'],
    ['Dr. Vikram Singh', 'vikram.singh@campus.edu', 'F004', 'Mathematics', 'Lecturer'],
  ];
  const faculty = [];
  for (const [name, email, employeeId, department, designation] of facultyData) {
    const user = await makeUser(name, email, 'faculty');
    faculty.push(await Faculty.create({ user: user._id, employeeId, department, designation, phone: '9876500000' }));
  }

  const firstNames = ['Aarav', 'Diya', 'Ishaan', 'Kavya', 'Rahul', 'Sneha', 'Arjun', 'Meera', 'Karan', 'Pooja', 'Nikhil', 'Riya', 'Aditya', 'Ananya', 'Siddharth', 'Tanvi', 'Yash', 'Neha', 'Manav', 'Isha'];
  const students = [];
  for (let i = 0; i < firstNames.length; i++) {
    const user = await makeUser(`${firstNames[i]} Verma`, `${firstNames[i].toLowerCase()}@student.campus.edu`, 'student');
    students.push(await Student.create({
      user: user._id,
      rollNumber: `S${String(i + 1).padStart(3, '0')}`,
      department: i % 2 === 0 ? 'Computer Science' : 'Electrical Engineering',
      semester: 3,
      phone: '9123400000',
    }));
  }

  const courseData = [
    ['CS201', 'Data Structures', 'Computer Science', 4],
    ['CS202', 'Database Systems', 'Computer Science', 4],
    ['CS203', 'Operating Systems', 'Computer Science', 3],
    ['EE201', 'Circuit Analysis', 'Electrical Engineering', 4],
    ['MA201', 'Discrete Mathematics', 'Mathematics', 3],
    ['HU201', 'Technical Communication', 'Humanities', 2],
  ];
  const courses = await Course.insertMany(courseData.map(([code, title, department, credits]) => ({ code, title, department, credits, semester: 3, description: `${title} - core course` })));

  // [course index, section name, faculty index]
  const sectionPlan = [[0, 'A', 0], [0, 'B', 1], [1, 'A', 1], [2, 'A', 0], [3, 'A', 2], [4, 'A', 3], [5, 'A', 3]];
  const sections = await Section.insertMany(sectionPlan.map(([c, name, f], i) => ({
    course: courses[c]._id, faculty: faculty[f]._id, name, academicYear: ACADEMIC_YEAR, capacity: 30, room: `R-${101 + i}`,
    schedule: [{ day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i % 5], startTime: '10:00', endTime: '11:00' }],
  })));

  // Every student takes 4 sections (rotating); this gives every section a decent class size.
  const enrollments = [];
  students.forEach((student, si) => {
    for (let k = 0; k < 4; k++) {
      const section = sections[(si + k * 2) % sections.length];
      if (!enrollments.some((e) => String(e.student) === String(student._id) && String(e.section) === String(section._id))) {
        enrollments.push({ student: student._id, section: section._id, course: section.course });
      }
    }
  });
  await Enrollment.insertMany(enrollments);

  // Attendance for the last 4 weeks of weekdays. Every 5th student has poor attendance on purpose.
  const days = [];
  for (let d = 1; days.length < 20; d++) {
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - d);
    if (![0, 6].includes(date.getUTCDay())) days.push(date);
  }
  const facultyOfSection = Object.fromEntries(sections.map((s) => [String(s._id), s.faculty]));
  const attendance = [];
  for (const e of enrollments) {
    const index = students.findIndex((s) => String(s._id) === String(e.student));
    const presentChance = index % 5 === 0 ? 0.55 : 0.9;
    for (const date of days) {
      const roll = random();
      attendance.push({
        student: e.student, section: e.section, course: e.course, markedBy: facultyOfSection[String(e.section)], date,
        status: roll < presentChance ? 'present' : roll < presentChance + 0.04 ? 'late' : 'absent',
      });
    }
  }
  await Attendance.insertMany(attendance);

  await Announcement.insertMany([
    { title: 'Welcome to the new semester', message: 'Classes begin on Monday. Please check your section timetable.', scope: 'university', author: admin._id, authorRole: 'admin' },
    { title: 'Library timings extended', message: 'The central library is now open until 9 PM on weekdays.', scope: 'university', author: admin._id, authorRole: 'admin' },
    { title: 'Assignment 1 released', message: 'Assignment 1 is due next Friday. Submit through the course portal.', scope: 'course', course: courses[0]._id, author: (await User.findById(faculty[0].user))._id, authorRole: 'faculty' },
    { title: 'Section A lab rescheduled', message: 'The Section A lab moves to Thursday 2 PM this week.', scope: 'section', section: sections[0]._id, course: courses[0]._id, author: faculty[0].user, authorRole: 'faculty' },
  ]);

  console.log(`Seeded: 1 admin, ${faculty.length} faculty, ${students.length} students, ${courses.length} courses, ${sections.length} sections, ${enrollments.length} enrollments, ${attendance.length} attendance records`);
  console.log(`Demo logins (password from SEED_PASSWORD): admin@campus.edu | anita.sharma@campus.edu | aarav@student.campus.edu`);
  await mongoose.disconnect();
};

run().catch((err) => { console.error(err); process.exit(1); });
