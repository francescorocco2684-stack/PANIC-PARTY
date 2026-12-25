@echo off
rem Come avvia.bat, ma con 3 giocatori finti che entrano dopo di te. Chiudendo questa finestra si chiudono anche loro.
cd /d "%~dp0"
if exist .venv\Scripts\python.exe start "" /b .venv\Scripts\python.exe -X utf8 tools\compagni.py --count 3
call avvia.bat %*
