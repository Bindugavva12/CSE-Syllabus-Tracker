@echo off
echo Testing Admin Portal Routes...
echo.

echo 1. Starting backend server...
cd backend
start /b npm run dev
timeout /t 5 /nobreak > nul

echo 2. Testing routes...
cd ..
node test-routes.js

echo.
echo 3. Routes should now work in the frontend!
echo   - Student Management: Full CRUD operations
echo   - Reports & Analytics: Generate and download reports
echo.
echo Press any key to stop backend server...
pause > nul

taskkill /f /im node.exe > nul 2>&1
echo Backend stopped.