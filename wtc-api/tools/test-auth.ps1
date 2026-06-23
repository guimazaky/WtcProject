$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:5030"

function Invoke-JsonPost {
    param(
        [string] $Url,
        [object] $Body
    )

    $json = $Body | ConvertTo-Json
    Invoke-RestMethod -Method Post -Uri $Url -ContentType "application/json" -Body $json
}

function Test-Login {
    param(
        [string] $Role,
        [string] $Email
    )

    $password = "senha12345"

    try {
        Invoke-JsonPost "$baseUrl/api/auth/register" @{
            name = "Usuario $Role"
            phone = "11999990000"
            email = $Email
            password = $password
            confirmPassword = $password
            role = $Role
        } | Out-Null
        "Registro ${Role}: OK"
    }
    catch {
        "Registro ${Role}: $($_.Exception.Message)"
    }

    $login = Invoke-JsonPost "$baseUrl/api/auth/login" @{
        email = $Email
        password = $password
    }

    if ([string]::IsNullOrWhiteSpace($login.token)) {
        throw "Login ${Role} nao retornou token."
    }

    $headers = @{ Authorization = "Bearer $($login.token)" }
    $me = Invoke-RestMethod -Method Get -Uri "$baseUrl/api/auth/me" -Headers $headers
    $roleRoute = Invoke-RestMethod -Method Get -Uri "$baseUrl/api/auth/$Role" -Headers $headers

    "Login ${Role}: OK"
    "Me ${Role}: $($me.email) / $($me.role)"
    "Rota ${Role}: $($roleRoute.message)"
}

Test-Login -Role "cliente" -Email "cliente.teste@wtc.com"
Test-Login -Role "operador" -Email "operador.teste@wtc.com"
