@echo off
rem Ouvre l'accueil de Canaan dans sa propre fenetre (voir launcher\Canaan.ps1).
start "" powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0launcher\Canaan.ps1"
