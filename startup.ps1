
$ErrorActionPreference = "Stop"

$Root = $PSScriptRoot

Write-Host "Starting ThatsAWrap development environment..." -ForegroundColor Cyan

# Check PostgreSQL
$pg = Get-Service postgresql* -ErrorAction SilentlyContinue |
    Where-Object { $_.Status -eq "Running" } |
    Select-Object -First 1

if (-not $pg) {
    Write-Host "PostgreSQL is not running." -ForegroundColor Red
    Write-Host "Start PostgreSQL 17 using Windows Services."
    exit 1
}

# Start backend
Write-Host "Starting backend..." -ForegroundColor Green

$BackendCommand = @"
Set-Location '$Root\backend'
`$env:DEBUG = 'true'
`$env:PYTHONPATH = '$Root\backend'
& '$Root\backend\.venv\Scripts\python.exe' src/server.py
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $BackendCommand

# Start frontend
Write-Host "Starting frontend..." -ForegroundColor Green

$FrontendCommand = @"
Set-Location '$Root\frontend'
npm start
"@

Start-Process powershell -ArgumentList "-NoExit", "-Command", $FrontendCommand

Write-Host ""
Write-Host "Development environment started." -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000"
Write-Host "Backend:  http://localhost:3001"
Write-Host "Database: localhost:5432"
