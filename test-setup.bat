@echo off
echo Testing CSE Syllabus Tracker Setup...
echo.

echo 1. Checking if MongoDB is running...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo ✓ MongoDB is running
) else (
    echo ✗ MongoDB is not running. Please start MongoDB first.
    pause
    exit /b 1
)

echo.
echo 2. Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% neq 0 (
    echo ✗ Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
echo 3. Seeding demo data...
node seedDemoData.js
if %ERRORLEVEL% neq 0 (
    echo ✗ Failed to seed demo data
    pause
    exit /b 1
)

echo.
echo 4. Installing frontend dependencies...
cd ..\frontend
call npm install
if %ERRORLEVEL% neq 0 (
    echo ✗ Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..
echo.
echo ✓ Setup completed successfully!
echo.
echo Demo Credentials:
echo Admin: admin@cse.edu / admin123
echo Faculty: faculty@cse.edu / faculty123
echo Student: student@cse.edu / student123
echo.
echo To start the application:
echo 1. Run: start-dev.bat
echo 2. Or manually start backend and frontend in separate terminals
echo.
pause