const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  completedTopics: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
  pendingTopics: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
  completionPercentage: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Progress', progressSchema);