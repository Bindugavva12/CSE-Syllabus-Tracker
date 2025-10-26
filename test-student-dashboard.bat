@echo off
echo Testing Student Dashboard Fix...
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
echo Student Dashboard Test:
echo - Go to http://localhost:3000/register
echo - Create a new student account with:
echo   * Name: Test Student
echo   * Email: test@student.edu
echo   * Role: Student
echo   * Select any Year and Section
echo - After registration, you should be redirected to Student Dashboard
echo - Verify no "fetchDashboardData" errors in browser console
echo - Dashboard should load with student info and progress
echo.
echo Alternative Test:
echo - Login with existing student: student@cse.edu / student123
echo - Navigate to Student Dashboard
echo - Check browser console for errors
echo.
echo Expected Result:
echo - No runtime errors in console
echo - Dashboard loads with student data
echo - Progress bars and subject info display correctly
echo.
pause