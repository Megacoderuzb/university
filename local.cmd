@echo off
rem Saytni shu kompyuterda Docker'siz yoqadi. To'xtatish: pastdagi uchta "uzswlu-web" oynasini yoping.
cd /d "%~dp0"
set "PG=C:\Program Files\PostgreSQL\18\bin"

"%PG%\pg_ctl.exe" -D .local\pg status >nul 2>&1 || start "uzswlu-web baza" /min "%PG%\pg_ctl.exe" -D .local\pg -l .local\pg.log -w start
for /l %%i in (1,1,30) do "%PG%\pg_isready.exe" -h 127.0.0.1 -p 5440 >nul 2>&1 || ping -n 2 127.0.0.1 >nul

netstat -ano | findstr /r /c:":4030 .*LISTENING" >nul || start "uzswlu-web API" /min /d "%~dp0apps\api" cmd /c "node --env-file=.env dist\src\main.js >> ..\..\.local\api.log 2>&1"
netstat -ano | findstr /r /c:":3030 .*LISTENING" >nul || start "uzswlu-web sayt" /min /d "%~dp0apps\web" cmd /c "node ..\..\node_modules\next\dist\bin\next start -p 3030 -H localhost >> ..\..\.local\web.log 2>&1"

curl.exe -fsS -o nul --retry 40 --retry-delay 1 --retry-all-errors http://localhost:4030/v1/health 2>nul && curl.exe -fsSL -o nul --retry 40 --retry-delay 1 --retry-all-errors http://localhost:3030/ 2>nul && (start "" http://localhost:3030 & exit /b 0)
echo Sayt ochilmadi. Sababi .local\pg.log, .local\api.log yoki .local\web.log faylida.
pause
