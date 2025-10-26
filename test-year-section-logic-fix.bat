@echo off
echo Testing Year/Section Logic Fix...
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
echo 4. Year/Section Logic Test Instructions:
echo.
echo STUDENT PORTAL TEST:
echo - Login as: student@cse.edu / student123
echo - Go to Student Dashboard
echo - Verify year/section displays as read-only information
echo - Check that "Change Year/Section" button is replaced with "Year/Section (Admin Only)"
echo - Verify no year/section link in sidebar navigation
echo - Confirm students cannot modify their year/section
echo.
echo ADMIN PORTAL TEST:
echo - Login as: admin@cse.edu / admin123
echo - Go to Admin Dashboard
echo - Navigate to "Students" in sidebar
echo - View list of all students with their current year/section
echo - Click edit button for any student
echo - Change their year and section using dropdowns
echo - Verify successful update and immediate reflection
echo.
echo SECURITY TEST:
echo - Try accessing /api/student/year-section PUT endpoint as student (should fail)
echo - Verify only admin can access /api/admin/students endpoints
echo - Check that proper authentication middleware is enforced
echo.
echo Expected Results:
echo - Students can only VIEW their year/section (read-only)
echo - Only admins can MODIFY student year/section assignments
echo - No "Using default data" errors
echo - Proper role-based access control enforced
echo - All UI changes reflect immediately after admin updates
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause