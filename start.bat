@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo  VenueRent - Kunlik ijara MVP (mockup)
echo  Ishga tushirilmoqda...
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js topilmadi. https://nodejs.org dan o'rnating ^(LTS^).
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Paketlarni o'rnatish ^(birinchi marta - bir oz vaqt oladi^)...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install muvaffaqiyatsiz tugadi.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Paketlar o'rnatilgan. Tashlab o'tilmoqda.
)

echo.
echo [2/2] Dev server ishga tushirilmoqda...
echo Brauzerda: http://localhost:8080
echo To'xtatish: Ctrl+C
echo.
call npm run dev

endlocal
