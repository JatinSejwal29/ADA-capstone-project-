const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    date: { type: Date, required: [true, 'Date is required'] },
    status: { type: String, enum: ['present', 'absent', 'late'], required: true },
    remarks: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

// Prevents duplicate attendance: one record per student, section and day.
attendanceSchema.index({ student: 1, section: 1, date: 1 }, { unique: true });
attendanceSchema.index({ section: 1, date: 1 });
attendanceSchema.index({ student: 1, course: 1 });

// Normalize to start of day (UTC) so the unique index works per calendar day.
attendanceSchema.pre('validate', function () {
  if (this.date) {
    const d = new Date(this.date);
    d.setUTCHours(0, 0, 0, 0);
    this.date = d;
  }
});

module.exports = mongoose.model('Attendance', attendanceSchema);
