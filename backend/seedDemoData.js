const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const Year = require('./models/Year');
const Section = require('./models/Section');
const Semester = require('./models/Semester');
const Subject = require('./models/Subject');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cse_syllabus_tracker');
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Year.deleteMany({});
    await Section.deleteMany({});
    await Semester.deleteMany({});
    await Subject.deleteMany({});

    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@cse.edu',
      password: 'admin123',
      role: 'admin'
    });

    // Create faculty user
    const faculty = await User.create({
      name: 'Dr. John Smith',
      email: 'faculty@cse.edu',
      password: 'faculty123',
      role: 'faculty'
    });

    // Create years
    const year1 = await Year.create({ year: 1, name: '1st Year' });
    const year2 = await Year.create({ year: 2, name: '2nd Year' });
    const year3 = await Year.create({ year: 3, name: '3rd Year' });
    const year4 = await Year.create({ year: 4, name: '4th Year' });

    // Create sections
    const section1A = await Section.create({ yearId: year1._id, name: 'A' });
    const section1B = await Section.create({ yearId: year1._id, name: 'B' });
    const section2A = await Section.create({ yearId: year2._id, name: 'A' });

    // Create semesters
    const sem1Y1 = await Semester.create({
      yearId: year1._id,
      semester: 1,
      name: '1st Year - Semester 1',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-05-15')
    });

    const sem2Y1 = await Semester.create({
      yearId: year1._id,
      semester: 2,
      name: '1st Year - Semester 2',
      startDate: new Date('2024-06-15'),
      endDate: new Date('2024-10-15')
    });

    const sem1Y2 = await Semester.create({
      yearId: year2._id,
      semester: 1,
      name: '2nd Year - Semester 1',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-05-15')
    });

    // Create subjects
    await Subject.create({
      semesterId: sem1Y1._id,
      name: 'Programming Fundamentals',
      code: 'CSE101',
      credits: 4,
      facultyId: faculty._id
    });

    await Subject.create({
      semesterId: sem1Y1._id,
      name: 'Mathematics I',
      code: 'MATH101',
      credits: 3,
      facultyId: faculty._id
    });

    await Subject.create({
      semesterId: sem1Y2._id,
      name: 'Data Structures',
      code: 'CSE201',
      credits: 4,
      facultyId: faculty._id
    });

    await Subject.create({
      semesterId: sem1Y2._id,
      name: 'Database Systems',
      code: 'CSE202',
      credits: 3
    });

    // Create student user
    await User.create({
      name: 'John Doe',
      email: 'student@cse.edu',
      password: 'student123',
      role: 'student',
      yearId: year1._id,
      sectionId: section1A._id
    });

    // Create additional student for testing
    await User.create({
      name: 'Jane Smith',
      email: 'jane@cse.edu',
      password: 'student123',
      role: 'student',
      yearId: year2._id,
      sectionId: section2A._id
    });

    // Update faculty with subjects
    await User.findByIdAndUpdate(faculty._id, {
      $push: { subjects: { $each: await Subject.find({ facultyId: faculty._id }).select('_id') } }
    });

    console.log('Demo data seeded successfully!');
    console.log('\nDemo Credentials:');
    console.log('Admin: admin@cse.edu / admin123');
    console.log('Faculty: faculty@cse.edu / faculty123');
    console.log('Student: student@cse.edu / student123');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seed function
connectDB().then(() => {
  seedData();
});