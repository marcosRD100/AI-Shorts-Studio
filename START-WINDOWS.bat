@echo off
setlocal
cd /d "%~dp0"
echo ==========================================
echo       AI SHORTS STUDIO - WINDOWS
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js no esta instalado.
  echo Instala Node.js 22.19 o superior desde https://nodejs.org/
  pause
  exit /b 1
)
for /f "tokens=1" %%v in ('node -p "process.versions.node"') do set NODE_VERSION=%%v
echo Node detectado: %NODE_VERSION%
if not exist "node_modules" (
  echo Instalando dependencias por primera vez...
  call npm install
  if errorlevel 1 goto failed
)
echo Iniciando el estudio y el servidor local...
call npm run dev:full
goto end
:failed
echo Hubo un error instalando dependencias.
pause
:end
endlocal
