const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    day: { type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], required: true },
    startTime: { type: String, required: true, match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm format'] },
    endTime: { type: String, required: true, match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:mm format'] },
  },
  { _id: false }
);

// A section is one offering of a course, taught by one faculty member.
const sectionSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    name: { type: String, required: [true, 'Section name is required'], trim: true, uppercase: true },
    academicYear: { type: String, required: true, match: [/^\d{4}-\d{4}$/, 'Use format 2025-2026'] },
    capacity: { type: Number, required: true, min: 1, max: 300, default: 60 },
    room: { type: String, trim: true },
    schedule: { type: [scheduleSchema], default: [] },
  },
  { timestamps: true }
);

sectionSchema.index({ course: 1, name: 1, academicYear: 1 }, { unique: true });
// "Which sections does this faculty teach?" - used for attendance permission checks.
sectionSchema.index({ faculty: 1 });

module.exports = mongoose.model('Section', sectionSchema);
