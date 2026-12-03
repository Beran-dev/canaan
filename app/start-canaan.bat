@echo off
rem Ouvre l'accueil de Canaan dans sa propre fenetre (voir launcher\Canaan.ps1).
rem Chaque lancement est note dans %LOCALAPPDATA%\Canaan\lanceur.log.
if not exist "%LOCALAPPDATA%\Canaan" mkdir "%LOCALAPPDATA%\Canaan"
>>"%LOCALAPPDATA%\Canaan\lanceur.log" echo %date% %time:~0,8%  start-canaan.bat
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0launcher\Canaan.ps1"