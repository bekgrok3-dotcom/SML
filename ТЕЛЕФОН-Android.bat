@echo off
chcp 65001 >nul
rem Телефон Android по USB-кабелю: телефон видит комп как localhost, локальный сервер и комнаты работают.
rem Нужно: platform-tools от Google (adb) в папке platform-tools рядом с этим файлом,
rem и на телефоне включена "Отладка по USB". Сначала запустите ЗАПУСК.bat.
cd /d "%~dp0"
set "ADB=platform-tools\adb.exe"
if not exist "%ADB%" (echo Нет platform-tools\adb.exe рядом с этим файлом. & pause & exit /b 1)
"%ADB%" reverse tcp:5174 tcp:5174
if errorlevel 1 (echo Телефон не найден: подключите кабель и разрешите отладку на телефоне. & pause & exit /b 1)
echo Готово. На телефоне в Chrome откройте: http://localhost:5174/
pause
