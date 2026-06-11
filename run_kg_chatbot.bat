@echo off
title KGChatBot Interview Prep
echo ======================================================
echo             Starting KGChatBot Platform
echo ======================================================
echo.
echo 1. Launching browser to http://localhost:3000 ...
start "" "http://localhost:3000"
echo.
echo 2. Running Python static web server on port 3000...
echo.
echo [Close this terminal window to stop the server]
echo.
python -m http.server 3000
pause
