const mongoose = require('mongoose');

const dailyUpdateSchema = new mongoose.Schema({
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  date: { type: Date, required: true, default: Date.now },
  topicsCovered: [{ type: String }],
  hoursCompleted: { type: Number, default: 0 },
  remarks: { type: String },
  progressPercentage: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Index for efficient queries
dailyUpdateSchema.index({ facultyId: 1, subjectId: 1, date: -1 });

module.exports = mongoose.model('DailyUpdate', dailyUpdateSchema);