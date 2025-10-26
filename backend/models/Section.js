const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema({
  yearId: { type: mongoose.Schema.Types.ObjectId, ref: 'Year', required: true },
  name: { type: String, required: true, enum: ['A', 'B', 'C'] },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Section', sectionSchema);