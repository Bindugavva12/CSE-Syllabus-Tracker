@echo off
echo Testing Admin Portal Fixes...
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
echo 4. Admin Portal Test Instructions:
echo.
echo Login as Admin: admin@cse.edu / admin123
echo.
echo STUDENT MANAGEMENT TEST:
echo - Navigate to "Students" in admin sidebar
echo - Verify student list loads without "Failed to fetch data" error
echo - Check that all students display with year/section info
echo - Test editing a student's year/section
echo - Verify successful update
echo.
echo REPORTS & ANALYTICS TEST:
echo - Navigate to "Reports" in admin sidebar
echo - Check Summary Statistics show real data (not hardcoded 85%, 12, 8, 150)
echo - Verify Detailed Report table shows actual subjects from database
echo - Test different report filters (Year, Semester, Faculty)
echo - Check that faculty names and progress percentages are accurate
echo - Verify no "No report data available" message when data exists
echo.
echo Expected Results:
echo - Student Management loads all students successfully
echo - Reports show accurate data from database
echo - Summary statistics reflect real numbers
echo - Detailed reports show correct subject information
echo - No "Failed to fetch data" errors
echo - All data consistent with actual database records
echo.
echo Debug Steps:
echo - Open browser console (F12) to check for errors
echo - Verify API calls return 200 status codes
echo - Check that data structures match expected format
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause