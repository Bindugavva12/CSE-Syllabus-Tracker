const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  topic: { type: String, required: true },
  description: { type: String },
  totalHours: { type: Number, required: true },
  coveredHours: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  order: { type: Number, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Topic', topicSchema);