@echo off

REM Compile and start the Sharetea POS GUI.
REM Requires Java 17+.

cd /d "%~dp0.."

set "CP=lib\postgresql-42.7.4.jar"

if not exist out mkdir out

javac -d out -cp "%CP%" src\*.java
if errorlevel 1 exit /b 1

if "%~1"=="" (
    java -cp "out;%CP%" PosApp db.properties
) else (
    java -cp "out;%CP%" PosApp "%~1"
)