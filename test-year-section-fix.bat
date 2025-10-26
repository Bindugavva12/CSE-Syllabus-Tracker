@echo off
echo Testing Year/Section Selection Fix...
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
echo 4. Year/Section Selection Test Instructions:
echo.
echo Test Scenario 1 - New Student:
echo - Register a new student account
echo - After registration, you should be redirected to Year/Section selection
echo - Verify years and sections load from backend (no "default data" message)
echo - Select a year and section, submit
echo - Verify successful update and redirect to dashboard
echo.
echo Test Scenario 2 - Existing Student:
echo - Login with: student@cse.edu / student123
echo - Go to Student Dashboard
echo - Click "Change Year/Section" button
echo - Verify current year/section loads properly
echo - Change to different year/section
echo - Verify successful update and dashboard refresh
echo.
echo Expected Results:
echo - No "Using default data - API connection failed" message
echo - Years and sections load from backend API
echo - Successful year/section updates with proper validation
echo - Dashboard shows updated year/section information
echo - No console errors during the process
echo.
echo Debug Steps:
echo - Open browser console (F12)
echo - Check Network tab for API calls
echo - Verify /api/public/years and /api/public/sections return data
echo - Verify /api/student/year-section PUT request succeeds
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause