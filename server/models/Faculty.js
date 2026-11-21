const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, required: [true, 'Employee ID is required'], unique: true, trim: true, uppercase: true },
    department: { type: String, required: [true, 'Department is required'], trim: true },
    designation: {
      type: String,
      enum: ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'],
      default: 'Assistant Professor',
    },
    phone: { type: String, trim: true, match: [/^[0-9+\-\s]{7,15}$/, 'Invalid phone number'] },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

facultySchema.index({ department: 1, status: 1 });

module.exports = mongoose.model('Faculty', facultySchema);
