@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo          GROWTH OS - STARTUP
echo ========================================

where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js is not installed.
  echo Install the LTS version from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: npm was not found. Reinstall Node.js LTS.
  pause
  exit /b 1
)

if not exist node_modules\ (
  echo Installing project dependencies. This needs an internet connection...
  call npm install
  if errorlevel 1 (
    echo ERROR: Dependency installation failed.
    pause
    exit /b 1
  )
)

echo.
echo Starting Growth OS...
echo Open http://localhost:3000 in your browser.
echo Keep this window open while using the website.
echo Press Ctrl+C to stop the server.
echo.
call npm start
pause
