@echo off
echo Starting CSE Syllabus Tracker - Admin Portal Fix...
echo.

echo 1. Checking MongoDB...
net start MongoDB 2>nul
if %errorlevel% neq 0 (
    echo MongoDB service not found. Starting mongod manually...
    start /b mongod --dbpath "C:\data\db" 2>nul
    timeout /t 3 /nobreak > nul
)

echo 2. Installing backend dependencies...
cd backend
call npm install > nul 2>&1

echo 3. Starting backend server...
start /b npm run dev
timeout /t 5 /nobreak > nul

echo 4. Testing backend endpoints...
cd ..
node test-backend.js

echo.
echo 5. Starting frontend...
cd frontend
call npm install > nul 2>&1
start /b npm start

echo.
echo ✅ Setup complete! 
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:5000
echo 👤 Admin Login: admin@cse.edu / admin123
echo.
echo Press any key to stop all services...
pause > nul

echo Stopping services...
taskkill /f /im node.exe > nul 2>&1
taskkill /f /im mongod.exe > nul 2>&1