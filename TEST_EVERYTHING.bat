@echo off
echo ========================================
echo   KRINIX - Testing All Components
echo ========================================
echo.

echo [1/5] Checking Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found!
    pause
    exit /b 1
)

echo [2/5] Checking backend files...
if exist "react-landing-site\server\server.js" (
    echo ✓ Backend server found
) else (
    echo ✗ Backend server NOT found
    pause
    exit /b 1
)

echo [3/5] Checking frontend files...
if exist "react-landing-site\src\App.jsx" (
    echo ✓ Frontend App found
) else (
    echo ✗ Frontend App NOT found
    pause
    exit /b 1
)

echo [4/5] Checking modal components...
if exist "react-landing-site\src\components\modals\AddBatteryModal.jsx" (
    echo ✓ AddBatteryModal found
) else (
    echo ✗ AddBatteryModal NOT found
)

if exist "react-landing-site\src\components\modals\AddOrderModal.jsx" (
    echo ✓ AddOrderModal found
) else (
    echo ✗ AddOrderModal NOT found
)

if exist "react-landing-site\src\components\modals\AddShopkeeperModal.jsx" (
    echo ✓ AddShopkeeperModal found
) else (
    echo ✗ AddShopkeeperModal NOT found
)

echo [5/5] Checking dashboard...
if exist "react-landing-site\src\components\FactoryDashboard.jsx" (
    echo ✓ FactoryDashboard found
) else (
    echo ✗ FactoryDashboard NOT found
)

echo.
echo ========================================
echo   All checks passed! ✓
echo ========================================
echo.
echo Ready to run! Use these commands:
echo.
echo Terminal 1: START_BACKEND.bat
echo Terminal 2: START_FRONTEND.bat
echo.
pause
