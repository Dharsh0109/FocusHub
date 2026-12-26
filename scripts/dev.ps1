$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$dockerReady = $false
try {
    docker info *> $null
    $dockerReady = $LASTEXITCODE -eq 0
} catch {}

if (-not $dockerReady) {
    $dockerDesktop = "$env:LOCALAPPDATA\Programs\DockerDesktop\Docker Desktop.exe"
    if (Test-Path $dockerDesktop) {
        Start-Process $dockerDesktop
    } else {
        throw "Docker Desktop was not found. Install or start Docker Desktop, then run npm run dev."
    }

    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Seconds 2
        docker info *> $null
        if ($LASTEXITCODE -eq 0) {
            $dockerReady = $true
            break
        }
    }
}

if (-not $dockerReady) {
    throw "Docker Desktop is not ready. Start Docker Desktop, then run npm run dev."
}

docker compose up -d db
if ($LASTEXITCODE -ne 0) {
    throw "Could not start the FocusHub PostgreSQL container."
}

$ready = $false
for ($i = 0; $i -lt 60; $i++) {
    docker compose exec -T db pg_isready -U focushub -d focushub *> $null
    if ($LASTEXITCODE -eq 0) {
        $ready = $true
        break
    }
    Start-Sleep -Seconds 1
}

if (-not $ready) {
    throw "PostgreSQL did not become ready on port 5433."
}

Set-Location (Join-Path $root "backend")
npx prisma migrate deploy
if ($LASTEXITCODE -ne 0) {
    throw "Database migrations failed."
}
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    throw "Prisma Client generation failed."
}

Set-Location $root
npx concurrently "npm run dev --prefix backend" "npm start --prefix frontend"
