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

// Define schemas
const yearSchema = new mongoose.Schema({
  year: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  yearId: { type: mongoose.Schema.Types.ObjectId, ref: 'Year', required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const semesterSchema = new mongoose.Schema({
  name: { type: String, required: true },
  number: { type: Number, required: true },
  yearId: { type: mongoose.Schema.Types.ObjectId, ref: 'Year', required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Year = mongoose.model('Year', yearSchema);
const Section = mongoose.model('Section', sectionSchema);
const Semester = mongoose.model('Semester', semesterSchema);

const seedBasicData = async () => {
  try {
    await connectDB();
    
    // Create Years
    const years = [];
    for (let i = 1; i <= 4; i++) {
      const year = await Year.create({
        year: i,
        name: `${i}${i === 1 ? 'st' : i === 2 ? 'nd' : i === 3 ? 'rd' : 'th'} Year`,
        isActive: true
      });
      years.push(year);
      console.log(`✅ Created Year: ${year.name}`);
    }
    
    // Create Sections for each year
    const sectionNames = ['A', 'B', 'C'];
    for (const year of years) {
      for (const sectionName of sectionNames) {
        await Section.create({
          name: sectionName,
          yearId: year._id,
          isActive: true
        });
        console.log(`✅ Created Section ${sectionName} for ${year.name}`);
      }
    }
    
    // Create Semesters for each year
    for (const year of years) {
      const semesterCount = 2; // 2 semesters per year
      for (let sem = 1; sem <= semesterCount; sem++) {
        await Semester.create({
          name: `Semester ${sem}`,
          number: sem,
          yearId: year._id,
          isActive: true
        });
        console.log(`✅ Created Semester ${sem} for ${year.name}`);
      }
    }
    
    console.log('🎉 Basic data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedBasicData();