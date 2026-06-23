$ErrorActionPreference = "Stop"

$apiRoot = Split-Path -Parent $PSScriptRoot
Set-Location $apiRoot

$env:DOCKER_CONFIG = Join-Path $apiRoot ".docker-config"
New-Item -ItemType Directory -Force -Path $env:DOCKER_CONFIG | Out-Null

docker logs wtc-mongodb
