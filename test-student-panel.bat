@echo off
echo Testing Complete Student Panel Functionality...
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
echo 4. Student Panel Test Instructions:
echo.
echo Login Credentials: student@cse.edu / student123
echo.
echo Test All Features:
echo.
echo 1. DASHBOARD:
echo    - Verify year/section display correctly
echo    - Check all quick action buttons work
echo    - Verify progress statistics display
echo.
echo 2. MY SUBJECTS:
echo    - Click "View Subjects" button
echo    - Verify subjects list displays with details
echo    - Check subject cards show faculty, semester info
echo.
echo 3. PROGRESS DETAILS:
echo    - Click "Progress Details" button
echo    - Verify no runtime errors in console
echo    - Check topic-wise progress displays
echo    - Test subject selection dropdown
echo.
echo 4. EXAM PREPARATION:
echo    - Click "Exam Prep" button
echo    - Verify preparation plan displays
echo    - Check priority-based recommendations
echo.
echo 5. STUDY PLANNER:
echo    - Click "Study Planner" button
echo    - Test adding new study plans
echo    - Mark plans as completed
echo    - Verify data persists in localStorage
echo.
echo 6. NAVIGATION:
echo    - Test all sidebar navigation links
echo    - Verify all pages load without errors
echo.
echo Expected Results:
echo - All buttons navigate correctly
echo - No runtime errors in browser console
echo - Data displays properly from backend
echo - Year/section shows accurate information
echo - All features are fully functional
echo.
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause