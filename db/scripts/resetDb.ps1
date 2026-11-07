$ErrorActionPreference = "Stop"
$EnvFile = Join-Path $PSScriptRoot "..\..\ .env"

$InitPath = Join-Path $PSScriptRoot "..\init"
$PostgresBin = "C:\Program Files\PostgreSQL\18\bin"
$env:PATH = "$PostgresBin;$env:PATH"

$DbHost = "localhost"
$DbPort = 5432
$DbUser = "postgres"
$DbName = "thatsawrap"

$Scripts = @(
    "00_drop_all.sql",
    "01_create_types.sql",
    "02_create_tables.sql",
    "03_populate_tables.sql"
)

foreach ($Script in $Scripts) {
    $File = Join-Path $InitPath $Script

    if (!(Test-Path $File)) {
        throw "SQL file not found: $File"
    }

    Write-Host "Executing $Script..." -ForegroundColor Yellow

    & psql `
        -v ON_ERROR_STOP=1 `
        -h $DbHost `
        -p $DbPort `
        -U $DbUser `
        -d $DbName `
        -f $File

    if ($LASTEXITCODE -ne 0) {
        throw "Database script failed: $Script"
    }
}

Write-Host "Database reset complete." -ForegroundColor Green