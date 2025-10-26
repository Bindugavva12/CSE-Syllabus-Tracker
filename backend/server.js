const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/database');

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/public', require('./routes/public'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/faculty', require('./routes/faculty'));
app.use('/api/student', require('./routes/student'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'CSE Syllabus Tracker API is running!' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = parseInt(process.env.PORT) || 5000;

// Function to find available port
const findAvailablePort = (startPort) => {
  return new Promise((resolve) => {
    // Ensure startPort is a number and within valid range
    const port = parseInt(startPort);
    if (port < 1024 || port > 65535) {
      console.error(`Invalid port ${port}. Using default port 3001.`);
      findAvailablePort(3001).then(resolve);
      return;
    }

    const server = app.listen(port, () => {
      const actualPort = server.address().port;
      console.log(`✅ Server running on port ${actualPort}`);
      console.log(`🌐 Backend API: http://localhost:${actualPort}`);
      resolve(server);
    });
    
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`Port ${port} is busy, trying ${port + 1}`);
        findAvailablePort(port + 1).then(resolve);
      } else {
        console.error('Server error:', err);
        process.exit(1);
      }
    });
  });
};

// Start server
findAvailablePort(PORT);

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down server...');
  process.exit(0);
});