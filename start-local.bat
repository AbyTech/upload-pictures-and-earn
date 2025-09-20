@echo off
echo ========================================
echo   INVESTEARN - LOCAL MODE (NO MONGODB)
echo ========================================
echo.

echo Installing dependencies...
call npm install

echo.
echo Starting application in LOCAL mode...
echo (No MongoDB installation required!)
echo.

node server-local.js

pause
