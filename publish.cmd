@echo off
powershell.exe -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0publish.ps1" %*
exit /b %errorlevel%
