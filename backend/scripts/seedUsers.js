const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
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

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true,
    trim: true,
    index: true
  },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['admin', 'faculty', 'student'], required: true },
  yearId: { type: mongoose.Schema.Types.ObjectId, ref: 'Year' },
  sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
  subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

const User = mongoose.model('User', userSchema);

const seedUsers = async () => {
  try {
    await connectDB();
    
    const demoUsers = [
      {
        name: 'Admin User',
        email: 'admin@cse.edu',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Faculty User',
        email: 'faculty@cse.edu',
        password: 'faculty123',
        role: 'faculty'
      },
      {
        name: 'Student User',
        email: 'student@cse.edu',
        password: 'student123',
        role: 'student'
      }
    ];

    for (const userData of demoUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created ${userData.role}: ${userData.email}`);
    }
    
    console.log('🎉 Demo users created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedUsers();