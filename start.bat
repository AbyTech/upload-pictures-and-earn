@echo off
echo Installing dependencies...
call npm install

echo.
echo Setting up database with default tasks...
call npm run seed

echo.
echo Starting the application...
call npm start

pause
