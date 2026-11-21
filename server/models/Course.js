const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: [true, 'Course code is required'], unique: true, trim: true, uppercase: true },
    title: { type: String, required: [true, 'Course title is required'], trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 1000 },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    credits: { type: Number, required: true, min: 1, max: 6 },
    semester: { type: Number, required: true, min: 1, max: 12 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courseSchema.index({ department: 1, semester: 1 });
// Text index powers keyword search on code and title.
courseSchema.index({ code: 'text', title: 'text' });

module.exports = mongoose.model('Course', courseSchema);
