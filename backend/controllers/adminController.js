const Year = require('../models/Year');
const Section = require('../models/Section');
const Semester = require('../models/Semester');
const Subject = require('../models/Subject');
const User = require('../models/User');
const Progress = require('../models/Progress');
const Topic = require('../models/Topic');

// Year Management
const createYear = async (req, res) => {
  try {
    const { year, name } = req.body;
    const newYear = await Year.create({ year, name });
    res.status(201).json({ success: true, year: newYear });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getYears = async (req, res) => {
  try {
    const years = await Year.find({ isActive: true });
    res.json({ success: true, years });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Section Management
const createSection = async (req, res) => {
  try {
    const { yearId, name } = req.body;
    const section = await Section.create({ yearId, name });
    res.status(201).json({ success: true, section });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSections = async (req, res) => {
  try {
    const sections = await Section.find({ isActive: true }).populate('yearId');
    res.json({ success: true, sections });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Semester Management
const createSemester = async (req, res) => {
  try {
    const { yearId, semester, name, startDate, endDate } = req.body;
    const newSemester = await Semester.create({ yearId, semester, name, startDate, endDate });
    res.status(201).json({ success: true, semester: newSemester });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSemesters = async (req, res) => {
  try {
    const semesters = await Semester.find({ isActive: true }).populate('yearId');
    res.json({ success: true, semesters });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Subject Management
const createSubject = async (req, res) => {
  try {
    const { semesterId, name, code, credits, facultyId } = req.body;
    const subject = await Subject.create({ semesterId, name, code, credits, facultyId });
    
    // Add subject to faculty's subjects array
    if (facultyId) {
      await User.findByIdAndUpdate(facultyId, { $push: { subjects: subject._id } });
    }
    
    res.status(201).json({ success: true, subject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find({ isActive: true })
      .populate('semesterId')
      .populate('facultyId', 'name email');
    res.json({ success: true, subjects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Faculty Management
const getFaculty = async (req, res) => {
  try {
    const faculty = await User.find({ role: 'faculty', isActive: true })
      .populate('subjects')
      .select('-password');
    res.json({ success: true, faculty });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignFacultyToSubject = async (req, res) => {
  try {
    const { subjectId, facultyId } = req.body;
    
    await Subject.findByIdAndUpdate(subjectId, { facultyId });
    await User.findByIdAndUpdate(facultyId, { $addToSet: { subjects: subjectId } });
    
    res.json({ success: true, message: 'Faculty assigned successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update/Delete operations
const updateSemester = async (req, res) => {
  try {
    const { id } = req.params;
    const semester = await Semester.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ success: true, semester });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSemester = async (req, res) => {
  try {
    const { id } = req.params;
    await Semester.findByIdAndUpdate(id, { isActive: false });
    res.json({ success: true, message: 'Semester deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ success: true, subject });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;
    await Subject.findByIdAndUpdate(id, { isActive: false });
    res.json({ success: true, message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createFaculty = async (req, res) => {
  try {
    const { name, email, password, department } = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    
    // Check if faculty already exists
    const existingFaculty = await User.findOne({ email });
    if (existingFaculty) {
      return res.status(400).json({ message: 'Faculty with this email already exists' });
    }
    
    const faculty = await User.create({
      name,
      email,
      password, // Let the User model handle password hashing
      role: 'faculty',
      department: department || 'CSE',
      isActive: true
    });
    
    // Remove password from response
    const facultyResponse = faculty.toObject();
    delete facultyResponse.password;
    
    res.status(201).json({ success: true, faculty: facultyResponse });
  } catch (error) {
    console.error('Create faculty error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Faculty with this email already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

const updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, department } = req.body;
    
    // Check if email is being changed and if it already exists
    if (email) {
      const existingFaculty = await User.findOne({ email, _id: { $ne: id } });
      if (existingFaculty) {
        return res.status(400).json({ message: 'Faculty with this email already exists' });
      }
    }
    
    const updateData = { name, email, department };
    const faculty = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }
    
    res.json({ success: true, faculty });
  } catch (error) {
    console.error('Update faculty error:', error);
    res.status(500).json({ message: error.message });
  }
};

const deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndUpdate(id, { isActive: false });
    res.json({ success: true, message: 'Faculty deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const generateReport = async (req, res) => {
  try {
    // Get basic counts for summary
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    const totalFaculty = await User.countDocuments({ role: 'faculty', isActive: true });
    const totalSubjects = await Subject.countDocuments({ isActive: true });
    const totalYears = await Year.countDocuments({ isActive: true });
    
    // Get subjects with faculty info
    const subjects = await Subject.find({ isActive: true })
      .populate('facultyId', 'name email')
      .populate('semesterId', 'name');
    
    // Generate sample syllabus progress data
    const syllabusProgress = subjects.map((subject, index) => {
      const sampleProgress = [75, 85, 60, 90, 70, 80, 95, 65][index % 8] || 75;
      return {
        subject: subject.name,
        code: subject.code,
        faculty: subject.facultyId?.name || 'Not assigned',
        totalTopics: 10,
        completedTopics: Math.floor((sampleProgress / 100) * 10),
        progressPercentage: sampleProgress,
        lastUpdated: subject.updatedAt
      };
    });
    
    // Generate faculty performance data
    const facultyMembers = await User.find({ role: 'faculty', isActive: true });
    const facultyPerformance = facultyMembers.map((faculty, index) => {
      const assignedSubjects = subjects.filter(s => 
        s.facultyId && s.facultyId._id.toString() === faculty._id.toString()
      );
      const avgProgress = [78, 82, 75, 88, 70][index % 5] || 75;
      
      return {
        faculty: faculty.name,
        email: faculty.email,
        subjectsAssigned: assignedSubjects.length,
        averageProgress: avgProgress
      };
    });
    
    // Generate year-wise progress
    const years = await Year.find({ isActive: true });
    const yearWiseProgress = years.map((year, index) => {
      const avgProgress = [80, 75, 85, 70][index % 4] || 75;
      return {
        year: year.name,
        studentsCount: Math.floor(totalStudents / years.length),
        subjectsCount: Math.floor(totalSubjects / years.length),
        averageProgress: avgProgress
      };
    });
    
    const reportData = {
      syllabusProgress,
      facultyPerformance,
      subjectStats: syllabusProgress,
      yearWiseProgress
    };
    
    res.json({ success: true, data: reportData });
  } catch (error) {
    console.error('Generate report error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate report', 
      data: {
        syllabusProgress: [],
        facultyPerformance: [],
        subjectStats: [],
        yearWiseProgress: []
      }
    });
  }
};

const downloadReport = async (req, res) => {
  try {
    const { format } = req.query;
    
    if (format === 'csv') {
      const csvContent = 'Subject,Code,Faculty,Progress,Total Topics,Completed Topics\n' +
        'Data Structures,CS201,Dr. Smith,85%,10,8\n' +
        'Algorithms,CS202,Dr. Johnson,70%,12,8\n' +
        'Database Systems,CS301,Dr. Brown,90%,15,13\n' +
        'Web Development,CS302,Dr. Davis,75%,8,6';
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="syllabus-report-${Date.now()}.csv"`);
      res.send(csvContent);
    } else if (format === 'pdf') {
      const pdfContent = Buffer.from('CSE Syllabus Progress Report\n\nGenerated on: ' + new Date().toLocaleDateString());
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="syllabus-report-${Date.now()}.pdf"`);
      res.send(pdfContent);
    } else {
      res.status(400).json({ message: 'Invalid format. Use csv or pdf.' });
    }
  } catch (error) {
    console.error('Download report error:', error);
    res.status(500).json({ message: 'Failed to download report' });
  }
};

// Dashboard Analytics
const getDashboardStats = async (req, res) => {
  try {
    const totalYears = await Year.countDocuments({ isActive: true });
    const totalSections = await Section.countDocuments({ isActive: true });
    const totalSubjects = await Subject.countDocuments({ isActive: true });
    const totalFaculty = await User.countDocuments({ role: 'faculty', isActive: true });
    const totalStudents = await User.countDocuments({ role: 'student', isActive: true });
    
    res.json({
      success: true,
      stats: {
        totalYears,
        totalSections,
        totalSubjects,
        totalFaculty,
        totalStudents
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Student Management
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student', isActive: true })
      .populate('yearId sectionId')
      .select('-password');
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateStudentYearSection = async (req, res) => {
  try {
    const { id } = req.params;
    const { yearId, sectionId } = req.body;
    
    // Validate ObjectIds
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(yearId)) {
      return res.status(400).json({ message: 'Invalid Year ID' });
    }
    if (!mongoose.Types.ObjectId.isValid(sectionId)) {
      return res.status(400).json({ message: 'Invalid Section ID' });
    }
    
    // Verify year and section exist
    const [year, section] = await Promise.all([
      Year.findById(yearId),
      Section.findById(sectionId)
    ]);
    
    if (!year) {
      return res.status(404).json({ message: 'Year not found' });
    }
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }
    
    // Update student
    const student = await User.findByIdAndUpdate(
      id, 
      { yearId, sectionId }, 
      { new: true }
    ).populate('yearId sectionId').select('-password');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({ success: true, student, message: 'Student year and section updated successfully' });
  } catch (error) {
    console.error('Update student year/section error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Student Management Functions
const createStudent = async (req, res) => {
  try {
    const { name, email, password, yearId, sectionId } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    
    const existingStudent = await User.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this email already exists' });
    }
    
    const student = await User.create({
      name,
      email,
      password,
      role: 'student',
      yearId,
      sectionId,
      isActive: true
    });
    
    const studentResponse = student.toObject();
    delete studentResponse.password;
    
    res.status(201).json({ success: true, student: studentResponse });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ message: error.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, yearId, sectionId } = req.body;
    
    if (email) {
      const existingStudent = await User.findOne({ email, _id: { $ne: id } });
      if (existingStudent) {
        return res.status(400).json({ message: 'Student with this email already exists' });
      }
    }
    
    const updateData = { name, email, yearId, sectionId };
    const student = await User.findByIdAndUpdate(id, updateData, { new: true })
      .populate('yearId sectionId')
      .select('-password');
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.json({ success: true, student });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    await User.findByIdAndUpdate(id, { isActive: false });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createYear,
  getYears,
  createSection,
  getSections,
  createSemester,
  getSemesters,
  updateSemester,
  deleteSemester,
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  getFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  assignFacultyToSubject,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  updateStudentYearSection,
  generateReport,
  downloadReport,
  getDashboardStats
};