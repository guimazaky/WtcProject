$ErrorActionPreference = "Stop"

$apiRoot = Split-Path -Parent $PSScriptRoot
Set-Location $apiRoot

$env:DOCKER_CONFIG = Join-Path $apiRoot ".docker-config"
New-Item -ItemType Directory -Force -Path $env:DOCKER_CONFIG | Out-Null

docker compose down -v --remove-orphans

$imageId = docker images mongo:7.0 -q
if (-not [string]::IsNullOrWhiteSpace($imageId)) {
    docker rmi mongo:7.0
}

docker compose pull mongodb
docker compose up -d mongodb
docker ps --filter name=wtc-mongodb
