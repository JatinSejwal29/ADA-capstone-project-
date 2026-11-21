const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNumber: { type: String, required: [true, 'Roll number is required'], unique: true, trim: true, uppercase: true },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    semester: { type: Number, required: true, min: 1, max: 12 },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s]{7,15}$/, 'Invalid phone number'] },
    dateOfBirth: { type: Date },
    address: { type: String, trim: true, maxlength: 250 },
    status: { type: String, enum: ['active', 'inactive', 'graduated'], default: 'active' },
  },
  { timestamps: true }
);

// Supports filtering the student list by department / semester / status.
studentSchema.index({ department: 1, semester: 1, status: 1 });

module.exports = mongoose.model('Student', studentSchema);
