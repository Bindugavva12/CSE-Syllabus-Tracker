const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Progress = require('../models/Progress');
const Semester = require('../models/Semester');
const User = require('../models/User');

// Get Student Subjects
const getStudentSubjects = async (req, res) => {
  try {
    const student = await User.findById(req.user.id).populate('yearId sectionId');
    if (!student.yearId) {
      return res.status(400).json({ message: 'Student year not set' });
    }

    const semesters = await Semester.find({ yearId: student.yearId._id, isActive: true });
    const semesterIds = semesters.map(s => s._id);
    
    const subjects = await Subject.find({ 
      semesterId: { $in: semesterIds }, 
      isActive: true 
    }).populate('semesterId facultyId', 'name email');

    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Subject Progress
const getSubjectProgress = async (req, res) => {
  try {
    const { subjectId } = req.params;
    
    let progress = await Progress.findOne({ 
      studentId: req.user.id, 
      subjectId 
    }).populate('completedTopics pendingTopics');

    if (!progress) {
      // Create initial progress record
      const topics = await Topic.find({ subjectId, isActive: true });
      progress = new Progress({
        studentId: req.user.id,
        subjectId,
        completedTopics: [],
        pendingTopics: topics.map(t => t._id),
        completionPercentage: 0
      });
      await progress.save();
      progress = await Progress.findById(progress._id).populate('completedTopics pendingTopics');
    }

    const allTopics = await Topic.find({ subjectId, isActive: true }).sort({ order: 1 });
    
    res.json({ 
      success: true, 
      progress,
      allTopics
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Student Dashboard
const getStudentDashboard = async (req, res) => {
  try {
    const student = await User.findById(req.user.id).populate('yearId sectionId');
    
    // Return basic dashboard even without year/section
    const defaultStats = {
      totalSubjects: 0,
      averageProgress: 0,
      subjectProgress: []
    };

    if (!student.yearId) {
      return res.json({
        success: true,
        needsYearSelection: false,
        student: {
          name: student.name,
          year: null,
          section: null
        },
        stats: defaultStats
      });
    }

    const semesters = await Semester.find({ yearId: student.yearId._id, isActive: true });
    const semesterIds = semesters.map(s => s._id);
    
    const subjects = await Subject.find({ 
      semesterId: { $in: semesterIds }, 
      isActive: true 
    });

    const subjectProgress = await Promise.all(
      subjects.map(async (subject) => {
        let progress = await Progress.findOne({ 
          studentId: req.user.id, 
          subjectId: subject._id 
        });

        if (!progress) {
          const topics = await Topic.find({ subjectId: subject._id, isActive: true });
          progress = {
            completionPercentage: 0,
            completedTopics: [],
            pendingTopics: topics
          };
        }

        return {
          subject: subject.name,
          code: subject.code,
          percentage: Math.round(progress.completionPercentage || 0),
          completed: progress.completedTopics?.length || 0,
          total: await Topic.countDocuments({ subjectId: subject._id, isActive: true })
        };
      })
    );

    const totalSubjects = subjects.length;
    const averageProgress = totalSubjects > 0 ? subjectProgress.reduce((sum, sp) => sum + sp.percentage, 0) / totalSubjects : 0;

    res.json({
      success: true,
      needsYearSelection: false,
      student: {
        name: student.name,
        year: student.yearId?.year,
        section: student.sectionId?.name
      },
      stats: {
        totalSubjects,
        averageProgress: Math.round(averageProgress),
        subjectProgress
      }
    });
  } catch (error) {
    console.error('Student dashboard error:', error);
    res.status(500).json({ message: error.message });
  }
};



// Get Exam Preparation Data
const getExamPreparation = async (req, res) => {
  try {
    const student = await User.findById(req.user.id).populate('yearId');
    const semesters = await Semester.find({ yearId: student.yearId._id, isActive: true });
    const semesterIds = semesters.map(s => s._id);
    
    const subjects = await Subject.find({ 
      semesterId: { $in: semesterIds }, 
      isActive: true 
    });

    const examPreparation = await Promise.all(
      subjects.map(async (subject) => {
        const progress = await Progress.findOne({ 
          studentId: req.user.id, 
          subjectId: subject._id 
        });

        const allTopics = await Topic.find({ subjectId: subject._id, isActive: true });
        const pendingTopics = allTopics.filter(topic => 
          !progress?.completedTopics?.includes(topic._id)
        );

        const totalPendingHours = pendingTopics.reduce((sum, topic) => sum + topic.totalHours, 0);
        
        // Assume 30 days until exam (this could be dynamic based on semester end date)
        const daysUntilExam = 30;
        const recommendedDailyHours = totalPendingHours / daysUntilExam;

        return {
          subject: subject.name,
          code: subject.code,
          pendingTopics: pendingTopics.length,
          totalPendingHours,
          daysUntilExam,
          recommendedDailyHours: Math.ceil(recommendedDailyHours * 10) / 10,
          completionPercentage: progress?.completionPercentage || 0
        };
      })
    );

    res.json({ success: true, examPreparation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getStudentSubjects,
  getSubjectProgress,
  getStudentDashboard,
  getExamPreparation
};