@echo off
setlocal
cd /d "%~dp0"
set "RUNTIME=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies"
if exist "%RUNTIME%\node\bin\node.exe" set "PATH=%RUNTIME%\node\bin;%RUNTIME%\native\git\cmd;%PATH%"
if not exist "node_modules\vite" (
  echo Run npm ci first with Node.js 24.
  pause
  exit /b 1
)
node -e "fetch('http://127.0.0.1:35478/__editor/content').then(r=>r.json()).then(d=>process.exit(d.revision&&d.token?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:35478/editor/"
  exit /b 0
)
node editor\server.mjs
if errorlevel 1 pause
