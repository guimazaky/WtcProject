# WTC API

Backend em ASP.NET Core com MongoDB e autenticacao JWT.

## Rodar local sem MongoDB

Em desenvolvimento, `appsettings.Development.json` usa:

```json
"UseInMemoryAuth": true
```

Assim a autenticacao pode ser testada em memoria, sem Docker e sem MongoDB. Os usuarios somem quando a API e reiniciada.

```powershell
cd C:\WtcProject\wtc-api
dotnet run
```

## Rodar o MongoDB

Na pasta do backend:

```powershell
cd C:\WtcProject\wtc-api
docker compose up -d mongodb
```

Se o container ficar em `Restarting` ou aparecer `exec format error`, recrie o Mongo:

```powershell
cd C:\WtcProject\wtc-api
.\tools\reset-mongodb.ps1
```

Para ver os logs:

```powershell
.\tools\mongodb-logs.ps1
```

## Rodar a API

```powershell
cd C:\WtcProject\wtc-api
dotnet run
```

## Scripts de teste

Os scripts ficam em `tools`:

```powershell
cd C:\WtcProject\wtc-api
.\tools\test-auth.ps1
.\tools\test-register.ps1
```

## OpenAPI

Em ambiente de desenvolvimento:

```http
GET /openapi/v1.json
```

## Autenticacao

Roles aceitas:

- `operador`
- `cliente`

Endpoints principais:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/auth/operador`
- `GET /api/auth/cliente`

O login e o registro retornam um JWT. Use esse token no header:

```http
Authorization: Bearer seu_token
```

Payload de registro esperado pelo app:

```json
{
  "phone": "11999990000",
  "email": "cliente@wtc.com",
  "password": "1234",
  "confirmPassword": "1234"
}
```

Por padrao, registros sem `role` sao criados como `cliente`. Para criar operador via API, envie:

```json
{
  "name": "Operador WTC",
  "phone": "11999990001",
  "email": "operador@wtc.com",
  "password": "1234",
  "confirmPassword": "1234",
  "role": "operador"
}
```

## Configuracao

As configuracoes locais ficam em `appsettings.Development.json`:

- `MongoDb:ConnectionString`
- `MongoDb:DatabaseName`
- `Jwt:Issuer`
- `Jwt:Audience`
- `Jwt:Secret`
- `Jwt:ExpiresInMinutes`

Troque o `Jwt:Secret` antes de usar em producao.
