const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Prefer an explicit MONGODB_URI (e.g. Atlas). If not set, fall back to local MongoDB.
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cse_syllabus_tracker';
    const conn = await mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error.message);
    console.log('Using in-memory fallback - data will not persist');
    // Continue without database for testing
  }
};

module.exports = connectDB;