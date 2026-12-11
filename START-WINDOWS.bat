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
node -e "const v=process.versions.node.split('.').map(Number); if(v[0]<22||(v[0]===22&&v[1]<19)){console.error('Necesitas Node.js 22.19 o superior. Version actual: '+process.versions.node);process.exit(1)}"
if errorlevel 1 (
  pause
  exit /b 1
)
echo Instalando o actualizando dependencias...
call npm install
if errorlevel 1 goto failed
echo Iniciando el estudio y el servidor local...
call npm run dev:full
goto end
:failed
echo Hubo un error instalando dependencias.
pause
:end
endlocal
