const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Year = require('./models/Year');
const Section = require('./models/Section');
const Semester = require('./models/Semester');
const Subject = require('./models/Subject');

const connectDB = require('./config/database');

const seedData = async () => {
  try {
    await connectDB();
    
    console.log('Seeding database...');
    
    // Clear existing data
    await User.deleteMany({});
    await Year.deleteMany({});
    await Section.deleteMany({});
    await Semester.deleteMany({});
    await Subject.deleteMany({});
    
    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@cse.edu',
      password: 'admin123',
      role: 'admin'
    });
    
    // Create years
    const year1 = await Year.create({ year: 1, name: '1st Year' });
    const year2 = await Year.create({ year: 2, name: '2nd Year' });
    const year3 = await Year.create({ year: 3, name: '3rd Year' });
    const year4 = await Year.create({ year: 4, name: '4th Year' });
    
    // Create sections
    await Section.create({ yearId: year1._id, name: 'A' });
    await Section.create({ yearId: year1._id, name: 'B' });
    await Section.create({ yearId: year2._id, name: 'A' });
    await Section.create({ yearId: year2._id, name: 'B' });
    
    // Create semesters
    const sem1 = await Semester.create({
      yearId: year1._id,
      semester: 1,
      name: 'Semester 1',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-05-31')
    });
    
    const sem2 = await Semester.create({
      yearId: year1._id,
      semester: 2,
      name: 'Semester 2',
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-11-30')
    });
    
    // Create faculty
    const faculty1 = await User.create({
      name: 'Dr. John Smith',
      email: 'faculty@cse.edu',
      password: 'faculty123',
      role: 'faculty'
    });
    
    const faculty2 = await User.create({
      name: 'Dr. Jane Doe',
      email: 'jane.doe@cse.edu',
      password: 'faculty123',
      role: 'faculty'
    });
    
    // Create subjects
    await Subject.create({
      semesterId: sem1._id,
      name: 'Programming Fundamentals',
      code: 'CS101',
      credits: 4,
      facultyId: faculty1._id
    });
    
    await Subject.create({
      semesterId: sem1._id,
      name: 'Mathematics I',
      code: 'MATH101',
      credits: 3,
      facultyId: faculty2._id
    });
    
    await Subject.create({
      semesterId: sem2._id,
      name: 'Data Structures',
      code: 'CS201',
      credits: 4,
      facultyId: faculty1._id
    });
    
    // Create student
    await User.create({
      name: 'Student User',
      email: 'student@cse.edu',
      password: 'student123',
      role: 'student',
      yearId: year1._id
    });
    
    console.log('✅ Database seeded successfully!');
    console.log('Admin: admin@cse.edu / admin123');
    console.log('Faculty: faculty@cse.edu / faculty123');
    console.log('Student: student@cse.edu / student123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();