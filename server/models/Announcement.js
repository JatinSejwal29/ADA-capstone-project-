const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
    message: { type: String, required: [true, 'Message is required'], trim: true, maxlength: 2000 },
    scope: { type: String, enum: ['university', 'course', 'section'], default: 'university' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    section: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorRole: { type: String, enum: ['admin', 'faculty'], required: true },
  },
  { timestamps: true }
);

// Course/section announcements must reference their target.
announcementSchema.pre('validate', function () {
  if (this.scope === 'course' && !this.course) this.invalidate('course', 'Course is required for course announcements');
  if (this.scope === 'section' && !this.section) this.invalidate('section', 'Section is required for section announcements');
  if (this.scope === 'university') {
    this.course = undefined;
    this.section = undefined;
  }
});

announcementSchema.index({ scope: 1, createdAt: -1 });
announcementSchema.index({ section: 1, createdAt: -1 });
announcementSchema.index({ course: 1, createdAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);
