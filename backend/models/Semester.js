const mongoose = require('mongoose');

const semesterSchema = new mongoose.Schema({
  yearId: { type: mongoose.Schema.Types.ObjectId, ref: 'Year', required: true },
  semester: { type: Number, required: true, min: 1, max: 2 },
  name: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Semester', semesterSchema);