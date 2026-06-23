$ErrorActionPreference = "Continue"

$apiRoot = Split-Path -Parent $PSScriptRoot
$logsRoot = Join-Path $apiRoot "logs"

Set-Location $apiRoot
New-Item -ItemType Directory -Force -Path $logsRoot | Out-Null
$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:ASPNETCORE_URLS = "http://localhost:5030"

dotnet ".\bin\Debug\net10.0\wtc-api.dll" *> (Join-Path $logsRoot "api-local.log")
