@echo off
TITLE ILC Complaint System Starter
echo ---------------------------------------------------
echo ILC Support Portal ko start kiya ja raha hai...
echo ---------------------------------------------------

:: 1. Docker containers start karna
echo [Step 1/3] Redis aur Database start ho rahe hain...
docker-compose up -d

:: Yahan 15 seconds ka wait zaroori hai taake Redis fully ready ho jaye
echo Redis aur DB ke initialize hone ka intezar karein (15s)...
timeout /t 15 /nobreak > NUL

:: Check karein ke Redis up hai ya nahi
echo Checking Docker containers status...
docker ps

:: 2. Naya terminal khol kar Backend start karna
echo [Step 2/3] Backend Server start ho raha hai...
start cmd /k "cd backend && npm run dev"

:: 5 seconds ka gap taake backend stabilize ho jaye
timeout /t 5 /nobreak > NUL

:: 3. Naya terminal khol kar Frontend start karna
echo [Step 3/3] Frontend (Vite) start ho raha hai...
start cmd /k "cd frontend && npm run dev"

echo ---------------------------------------------------
echo All systems are booting up!
echo Dashboard: http://localhost:5173
echo ---------------------------------------------------
pause