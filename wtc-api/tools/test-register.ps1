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

function Test-Register {
    param(
        [string] $Role,
        [string] $Email
    )

    $response = Invoke-JsonPost "$baseUrl/api/auth/register" @{
        name = "Registro $Role"
        phone = "11999990000"
        email = $Email
        password = "senha12345"
        confirmPassword = "senha12345"
        role = $Role
    }

    if ([string]::IsNullOrWhiteSpace($response.token)) {
        throw "Registro ${Role} nao retornou JWT."
    }

    if ($response.user.email -ne $Email -or $response.user.role -ne $Role) {
        throw "Registro ${Role} retornou usuario incorreto."
    }

    $headers = @{ Authorization = "Bearer $($response.token)" }
    $me = Invoke-RestMethod -Method Get -Uri "$baseUrl/api/auth/me" -Headers $headers

    "Registro ${Role}: OK"
    "JWT ${Role}: OK"
    "Me ${Role}: $($me.email) / $($me.role)"
}

Test-Register -Role "cliente" -Email "cliente.registro@wtc.com"
Test-Register -Role "operador" -Email "operador.registro@wtc.com"

try {
    Invoke-JsonPost "$baseUrl/api/auth/register" @{
        name = "Cliente Duplicado"
        phone = "11999990000"
        email = "cliente.registro@wtc.com"
        password = "senha12345"
        confirmPassword = "senha12345"
        role = "cliente"
    } | Out-Null

    throw "Registro duplicado foi aceito."
}
catch {
    if ($_.Exception.Message -like "*400*" -or $_.ErrorDetails.Message -like "*Ja existe*") {
        "Registro duplicado: OK"
    }
    else {
        throw
    }
}
