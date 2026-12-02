@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
    py -3 serve.py
    if errorlevel 1 pause
    exit /b
)
where python >nul 2>nul
if not errorlevel 1 (
    python serve.py
    if errorlevel 1 pause
    exit /b
)
echo Python 3 is required. Install it, or use VS Code Live Server on dist/index.html.
pause
