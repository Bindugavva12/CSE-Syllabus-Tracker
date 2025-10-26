#!/bin/bash

echo "Starting CSE Syllabus Tracker Development Environment..."
echo ""

echo "Installing Backend Dependencies..."
cd backend
npm install
echo ""

echo "Installing Frontend Dependencies..."
cd ../frontend
npm install
echo ""

echo "Starting Backend Server..."
cd ../backend
gnome-terminal --title="Backend Server" -- bash -c "npm run dev; exec bash" &
echo ""

echo "Waiting for backend to start..."
sleep 5
echo ""

echo "Starting Frontend Development Server..."
cd ../frontend
gnome-terminal --title="Frontend Server" -- bash -c "npm start; exec bash" &
echo ""

echo ""
echo "========================================"
echo "CSE Syllabus Tracker is starting up!"
echo "========================================"
echo ""
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Demo Credentials:"
echo "Admin: admin@cse.edu / admin123"
echo "Faculty: faculty@cse.edu / faculty123"
echo "Student: student@cse.edu / student123"
echo ""
echo "To seed the database with sample data:"
echo "cd backend && npm run seed"
echo ""