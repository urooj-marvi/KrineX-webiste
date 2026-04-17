@echo off
echo ========================================
echo DEBUGGING KRINIX ISSUES
echo ========================================
echo.
echo This will show you what's in the database
echo and what each user should see.
echo.
pause

cd react-landing-site\server
node debug_current_state.js

echo.
echo ========================================
echo Debug complete!
echo ========================================
echo.
echo Please share the output above with me.
echo.
pause
