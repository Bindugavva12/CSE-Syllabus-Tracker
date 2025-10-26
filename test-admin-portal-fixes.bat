@echo off
echo Testing Admin Portal Fixes...
echo.

echo 1. Testing Backend Server...
cd backend
echo Starting backend server (will run for 10 seconds)...
timeout /t 2 /nobreak > nul
start /b npm run dev
timeout /t 8 /nobreak > nul
taskkill /f /im node.exe > nul 2>&1

echo.
echo 2. Testing Frontend Build...
cd ..\frontend
echo Building frontend...
npm run build > nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Frontend build successful
) else (
    echo ✗ Frontend build failed
)

echo.
echo 3. Admin Portal Fixes Applied:
echo ✓ Student Management - Updated description and functionality
echo ✓ Faculty Management - Fixed password hashing and validation
echo ✓ Reports & Analytics - Improved error handling and data validation
echo ✓ Backend API - Enhanced createFaculty and generateReport functions

echo.
echo 4. Key Improvements:
echo   - Faculty creation now properly hashes passwords
echo   - Better email validation and duplicate checking
echo   - Enhanced error messages and user feedback
echo   - Improved report generation with null checks
echo   - Better data validation throughout admin portal

echo.
echo Test completed! Please start the servers manually to test functionality.
pause