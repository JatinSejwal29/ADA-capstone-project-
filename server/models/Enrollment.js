const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    status: { type: String, enum: ['enrolled', 'dropped', 'completed'], default: 'enrolled' },
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A student can be enrolled in a section only once.
enrollmentSchema.index({ student: 1, section: 1 }, { unique: true });
enrollmentSchema.index({ section: 1, status: 1 });
enrollmentSchema.index({ course: 1 });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
