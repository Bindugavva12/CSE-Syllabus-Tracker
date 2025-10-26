@echo off
echo Testing Faculty Panel and Student Registration Fixes...
echo.

echo 1. Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo 2. Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo 3. Starting frontend server...
cd ..\frontend
start "Frontend Server" cmd /k "npm start"

echo.
echo 4. Test Instructions:
echo.
echo Faculty Panel - Progress Analytics:
echo - Login as faculty@cse.edu / faculty123
echo - Go to Progress Analytics
echo - Click "Refresh Data" button
echo - Verify loading indicator appears and data refreshes
echo.
echo Student Registration:
echo - Go to /register
echo - Select role as "Student"
echo - Choose a year and section from dropdowns
echo - Complete registration form
echo - Verify no ObjectId errors occur
echo.
echo Both servers are starting...
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause