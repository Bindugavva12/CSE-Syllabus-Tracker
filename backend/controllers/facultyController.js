const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Progress = require('../models/Progress');
const User = require('../models/User');
const Notification = require('../models/Notification');
const DailyUpdate = require('../models/DailyUpdate');

// Get Faculty Subjects
const getFacultySubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ facultyId: req.user.id, isActive: true })
      .populate('semesterId');
    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upload Syllabus Topics
const uploadSyllabus = async (req, res) => {
  try {
    const { subjectId, topics } = req.body;
    
    // Verify faculty owns this subject
    const subject = await Subject.findOne({ _id: subjectId, facultyId: req.user.id });
    if (!subject) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Delete existing topics for this subject
    await Topic.deleteMany({ subjectId });

    // Create new topics
    const createdTopics = await Topic.insertMany(
      topics.map((topic, index) => ({
        ...topic,
        subjectId,
        order: index + 1
      }))
    );

    // Update subject total hours
    const totalHours = topics.reduce((sum, topic) => sum + topic.totalHours, 0);
    await Subject.findByIdAndUpdate(subjectId, { totalHours });

    // Notify students about syllabus update
    const students = await User.find({ role: 'student', isActive: true });
    const notifications = students.map(student => ({
      userId: student._id,
      title: 'Syllabus Updated',
      message: `Syllabus for ${subject.name} has been updated`,
      type: 'info',
      relatedId: subjectId,
      relatedModel: 'Subject'
    }));
    await Notification.insertMany(notifications);

    res.status(201).json({ success: true, topics: createdTopics });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Subject Topics
const getSubjectTopics = async (req, res) => {
  try {
    const { subjectId } = req.params;
    
    const subject = await Subject.findOne({ _id: subjectId, facultyId: req.user.id });
    if (!subject) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const topics = await Topic.find({ subjectId, isActive: true }).sort({ order: 1 });
    res.json({ success: true, topics });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Daily Update - Mark Topics as Covered
const updateTopicProgress = async (req, res) => {
  try {
    const { topicId, coveredHours, status } = req.body;
    
    const topic = await Topic.findById(topicId).populate('subjectId');
    if (!topic || topic.subjectId.facultyId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedTopic = await Topic.findByIdAndUpdate(
      topicId,
      { 
        coveredHours: Math.min(coveredHours, topic.totalHours),
        status: status || (coveredHours >= topic.totalHours ? 'completed' : 'in-progress')
      },
      { new: true }
    );

    // Update progress for all students
    const students = await User.find({ role: 'student', isActive: true });
    for (const student of students) {
      let progress = await Progress.findOne({ 
        studentId: student._id, 
        subjectId: topic.subjectId._id 
      });

      if (!progress) {
        progress = new Progress({
          studentId: student._id,
          subjectId: topic.subjectId._id,
          completedTopics: [],
          pendingTopics: []
        });
      }

      if (updatedTopic.status === 'completed') {
        progress.completedTopics.addToSet(topicId);
        progress.pendingTopics.pull(topicId);
      } else {
        progress.pendingTopics.addToSet(topicId);
        progress.completedTopics.pull(topicId);
      }

      // Calculate completion percentage
      const allTopics = await Topic.find({ subjectId: topic.subjectId._id, isActive: true });
      progress.completionPercentage = (progress.completedTopics.length / allTopics.length) * 100;
      progress.lastUpdated = new Date();

      await progress.save();
    }

    // Create daily update record
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let dailyUpdate = await DailyUpdate.findOne({
      facultyId: req.user.id,
      subjectId: topic.subjectId._id,
      date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    });

    if (!dailyUpdate) {
      dailyUpdate = new DailyUpdate({
        facultyId: req.user.id,
        subjectId: topic.subjectId._id,
        date: new Date(),
        topicsCovered: [topic.topic],
        hoursCompleted: coveredHours,
        progressPercentage: 0
      });
    } else {
      if (!dailyUpdate.topicsCovered.includes(topic.topic)) {
        dailyUpdate.topicsCovered.push(topic.topic);
      }
      dailyUpdate.hoursCompleted += coveredHours;
    }

    // Calculate overall progress for the subject
    const allTopics = await Topic.find({ subjectId: topic.subjectId._id, isActive: true });
    const completedTopics = allTopics.filter(t => t.status === 'completed');
    dailyUpdate.progressPercentage = (completedTopics.length / allTopics.length) * 100;
    
    await dailyUpdate.save();

    res.json({ success: true, topic: updatedTopic });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Faculty Dashboard Stats
const getFacultyDashboard = async (req, res) => {
  try {
    const subjects = await Subject.find({ facultyId: req.user.id, isActive: true });
    const subjectIds = subjects.map(s => s._id);
    
    const totalTopics = await Topic.countDocuments({ subjectId: { $in: subjectIds }, isActive: true });
    const completedTopics = await Topic.countDocuments({ 
      subjectId: { $in: subjectIds }, 
      status: 'completed',
      isActive: true 
    });
    
    const subjectProgress = await Promise.all(
      subjects.map(async (subject) => {
        const topics = await Topic.find({ subjectId: subject._id, isActive: true });
        const completed = topics.filter(t => t.status === 'completed').length;
        const total = topics.length;
        
        return {
          subject: subject.name,
          completed,
          total,
          percentage: total > 0 ? Math.round((completed / total) * 100) : 0
        };
      })
    );

    res.json({
      success: true,
      stats: {
        totalSubjects: subjects.length,
        totalTopics,
        completedTopics,
        overallProgress: totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
        subjectProgress
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Daily Updates History
const getDailyUpdates = async (req, res) => {
  try {
    const { subjectId, dateRange = 30 } = req.query;
    
    const query = { facultyId: req.user.id };
    if (subjectId) query.subjectId = subjectId;
    
    const daysAgo = parseInt(dateRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
    query.date = { $gte: cutoffDate };
    
    const updates = await DailyUpdate.find(query)
      .populate('subjectId', 'name code')
      .sort({ date: -1 })
      .limit(50);
    
    res.json({ success: true, updates });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFacultySubjects,
  uploadSyllabus,
  getSubjectTopics,
  updateTopicProgress,
  getFacultyDashboard,
  getDailyUpdates
};