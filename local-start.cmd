@echo off

:: Change to the directory where the script is located
cd %~dp0


:: Fix .env line endings and trailing spaces
powershell -NoProfile -Command "(Get-Content .env -Raw) -replace '[ \t]+\r?\n', \"`n\" | Set-Content .env -Encoding ascii"

:: Configure the oracle instant client env variable
set "PATH=D:\software\oracle\instantclient_23_26\instantclient-basic-windows.x64-23.26.4.0.0\instantclient_23_26;%PATH%"

:: Start Node application
node server.js

exit /b 0
