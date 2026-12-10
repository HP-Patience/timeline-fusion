@echo off
setlocal
pushd "%~dp0" || goto fail

where bun >nul 2>&1
if errorlevel 1 (
    echo Bun was not found. Install it from https://bun.sh/ and try again.
    goto project_fail
)

if not exist "node_modules\next\dist\bin\next" (
    call bun install || goto project_fail
)

echo Open the Local URL shown below. Press Ctrl+C to stop.
call bun run dev || goto project_fail
popd
exit /b 0

:project_fail
popd
:fail
echo Timeline Fusion could not start. See the error above.
pause
exit /b 1
