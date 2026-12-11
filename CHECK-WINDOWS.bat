@echo off
setlocal
cd /d "%~dp0"
echo Comprobando AI Shorts Studio...
where node >nul 2>nul
if errorlevel 1 (
  echo Instala Node.js 22.19 o superior desde https://nodejs.org/
  pause
  exit /b 1
)
if not exist "node_modules" call npm install
if errorlevel 1 goto failed
call npm test
if errorlevel 1 goto failed
call npm run build
if errorlevel 1 goto failed
echo.
echo Pruebas y compilacion completadas.
pause
exit /b 0
:failed
echo La comprobacion encontro un error. Copia el mensaje para revisarlo.
pause
exit /b 1
