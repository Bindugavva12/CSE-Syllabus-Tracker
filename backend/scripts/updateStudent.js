const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cse_syllabus_tracker');
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
const Year = mongoose.model('Year', new mongoose.Schema({}, { strict: false }));
const Section = mongoose.model('Section', new mongoose.Schema({}, { strict: false }));

const updateStudent = async () => {
  try {
    await connectDB();
    
    // Find the student user
    const student = await User.findOne({ email: 'student@cse.edu' });
    if (!student) {
      console.log('❌ Student user not found');
      process.exit(1);
    }
    
    // Find first year and section A
    const firstYear = await Year.findOne({ year: 1 });
    const sectionA = await Section.findOne({ name: 'A', yearId: firstYear._id });
    
    // Update student with year and section
    await User.findByIdAndUpdate(student._id, {
      yearId: firstYear._id,
      sectionId: sectionA._id
    });
    
    console.log('✅ Updated student with Year 1, Section A');
    process.exit(0);
  } catch (error) {
    console.error('Update failed:', error);
    process.exit(1);
  }
};

updateStudent();