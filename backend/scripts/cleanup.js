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

const cleanup = async () => {
  try {
    await connectDB();
    
    // Drop the users collection to start fresh
    await mongoose.connection.db.dropCollection('users');
    console.log('✅ Users collection dropped successfully');
    
    // Also clean up any related collections that might have stale references
    const collections = ['notifications', 'progresses'];
    for (const collection of collections) {
      try {
        await mongoose.connection.db.dropCollection(collection);
        console.log(`✅ ${collection} collection dropped`);
      } catch (error) {
        console.log(`ℹ️  ${collection} collection doesn't exist or already empty`);
      }
    }
    
    console.log('🎉 Database cleanup completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Cleanup failed:', error);
    process.exit(1);
  }
};

cleanup();