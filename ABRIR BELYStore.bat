
@echo off
cd /d C:\Users\caioa\projetos
start "BelyStore Admin" cmd /k "npm.cmd start"
timeout /t 3 /nobreak >nul
start http://127.0.0.1:3000
