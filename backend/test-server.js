const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

console.log('Testing backend server startup...');

try {
  const app = express();
  
  // Basic middleware
  app.use(cors());
  app.use(express.json());
  
  // Test route
  app.get('/test', (req, res) => {
    res.json({ message: 'Backend is working!' });
  });
  
  const PORT = process.env.PORT || 3001;
  
  const server = app.listen(PORT, () => {
    console.log(`✅ Backend server started successfully on port ${PORT}`);
    console.log('✅ All basic middleware loaded');
    
    // Test database connection
    const connectDB = require('./config/database');
    connectDB().then(() => {
      console.log('✅ Database connection test completed');
      
      // Test model loading
      try {
        const User = require('./models/User');
        console.log('✅ User model loaded successfully');
        
        const Year = require('./models/Year');
        console.log('✅ Year model loaded successfully');
        
        const Subject = require('./models/Subject');
        console.log('✅ Subject model loaded successfully');
        
        console.log('✅ All models loaded successfully');
        
        // Test controllers
        const authController = require('./controllers/authController');
        console.log('✅ Auth controller loaded successfully');
        
        const adminController = require('./controllers/adminController');
        console.log('✅ Admin controller loaded successfully');
        
        console.log('✅ All controllers loaded successfully');
        
        console.log('\n🎉 Backend test completed successfully!');
        console.log('Server is ready to handle requests.');
        
      } catch (error) {
        console.error('❌ Error loading models/controllers:', error.message);
      }
    }).catch(error => {
      console.log('⚠️ Database connection failed, but server can still run:', error.message);
    });
  });
  
  server.on('error', (error) => {
    console.error('❌ Server error:', error.message);
  });
  
} catch (error) {
  console.error('❌ Failed to start backend server:', error.message);
  process.exit(1);
}