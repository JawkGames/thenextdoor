@echo off
rem The Next Door: cift tiklayinca oyunu masaustu penceresinde acar.
rem Bu siyah pencere oyun acikken acik kalir; oyunu kapatinca kendisi kapanir.
title The Next Door - Who's the Killer
cd /d "%~dp0"
if not exist node_modules (
  echo Ilk acilis: gerekli dosyalar kuruluyor, biraz surebilir...
  call npm install
)
call npm run masaustu
if errorlevel 1 pause
