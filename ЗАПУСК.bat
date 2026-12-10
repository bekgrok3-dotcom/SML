@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Small Magic - сервер для 2 игроков
where node >nul 2>nul
if errorlevel 1 (echo Не найден Node.js! Установите Node.js (https://nodejs.org) и повторите. & pause & exit /b 1)
start "" "http://localhost:5174/"
node dist\server.mjs dist 5174
pause
