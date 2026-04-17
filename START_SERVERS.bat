@echo off
echo ========================================
echo KRINIX Application Startup Script
echo ========================================
echo.

echo Step 1: Checking MySQL...
echo Please ensure MySQL is running in XAMPP/WAMP
echo Press any key once MySQL is running...
pause > nul

echo.
echo Step 2: Starting Backend Server...
start "Krinix Backend" cmd /k "cd kr\react-landing-site\server && npm start"

echo Waiting for backend to initialize...
timeout /t 5 /nobreak > nul

echo.
echo Step 3: Starting Frontend...
start "Krinix Frontend" cmd /k "cd kr\react-landing-site && npm run dev"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Check the opened terminal windows for any errors.
echo Press any key to exit this window...
pause > nul
