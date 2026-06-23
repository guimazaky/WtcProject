$ErrorActionPreference = "Continue"

$apiRoot = Split-Path -Parent $PSScriptRoot
$logsRoot = Join-Path $apiRoot "logs"

Set-Location $apiRoot
$env:DOCKER_CONFIG = Join-Path $apiRoot ".docker-config"
New-Item -ItemType Directory -Force -Path $env:DOCKER_CONFIG | Out-Null
New-Item -ItemType Directory -Force -Path $logsRoot | Out-Null

"[$(Get-Date -Format o)] Starting API with in-memory auth..." | Out-File -FilePath (Join-Path $logsRoot "api-check.log") -Encoding utf8
$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:APPDATA = Join-Path $apiRoot ".dotnet-appdata"
$env:NUGET_PACKAGES = "C:\Users\guima\.nuget\packages"
New-Item -ItemType Directory -Force -Path $env:APPDATA | Out-Null
dotnet restore ".\wtc-api.csproj" --configfile ".\NuGet.Config" --ignore-failed-sources *>> (Join-Path $logsRoot "api-run.log")
dotnet build ".\wtc-api.csproj" --no-restore *>> (Join-Path $logsRoot "api-run.log")
dotnet ".\bin\Debug\net10.0\wtc-api.dll" --urls "http://localhost:5030" *>> (Join-Path $logsRoot "api-run.log")
