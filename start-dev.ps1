# Start both Backend and Frontend dev servers together
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Backend (port 5000) and Frontend (port 3000)..." -ForegroundColor Cyan

$backend = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory (Join-Path $root "backend") -PassThru -NoNewWindow
$frontend = Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -WorkingDirectory (Join-Path $root "frontend") -PassThru -NoNewWindow

try {
    Wait-Process -Id $backend.Id, $frontend.Id
} finally {
    Write-Host "`nStopping servers..." -ForegroundColor Yellow
    if (!$backend.HasExited) { Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue }
    if (!$frontend.HasExited) { Stop-Process -Id $frontend.Id -Force -ErrorAction SilentlyContinue }
}
