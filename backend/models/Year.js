const mongoose = require('mongoose');

const yearSchema = new mongoose.Schema({
  year: { type: Number, required: true, min: 1, max: 4 },
  name: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Year', yearSchema);