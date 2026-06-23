# WTC Project

![.NET](https://img.shields.io/badge/.NET-10-512BD4)
![React Native](https://img.shields.io/badge/React_Native-Expo-61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)
![JWT](https://img.shields.io/badge/Auth-JWT-black)
![AI](https://img.shields.io/badge/AI-OpenAI-10A37F)

Aplicacao mobile full stack para gestao de campanhas, clientes e mensagens. O projeto combina um app em React Native/Expo com uma API RESTful em ASP.NET Core, autenticacao JWT com controle de roles, persistencia em MongoDB e recursos de inteligencia artificial para gerar rascunhos de campanhas comerciais.

## Visao geral

O WTC Project foi desenvolvido como uma solucao completa para operadores criarem campanhas, conversarem com clientes e utilizarem IA para acelerar a producao de conteudos comerciais.

Principais recursos:

- Cadastro e login de usuarios.
- Autenticacao com JWT.
- Controle de acesso por roles: `operador` e `cliente`.
- Criacao, listagem e exclusao de campanhas.
- Conversas e envio de mensagens entre usuarios.
- Envio de campanhas dentro das conversas.
- Geracao de rascunhos de campanha com IA.
- Persistencia com MongoDB.
- Documentacao OpenAPI no backend.

## Tecnologias

| Area | Tecnologias |
| --- | --- |
| Mobile | React Native, Expo, Expo Router, TypeScript, NativeWind |
| Backend | ASP.NET Core, C#, REST API, JWT Bearer |
| Banco de dados | MongoDB |
| IA | OpenAI Responses API, modo demo local |
| Infra local | Docker Compose |
| Documentacao | README, OpenAPI, diagramas de arquitetura |

## Arquitetura

```text
React Native / Expo App
        |
        v
ASP.NET Core REST API
        |
        v
Services e Repositories
        |
        v
MongoDB
```

Fluxo interno do backend:

```text
Controllers -> Services -> Repositories -> MongoDB
```

Mais detalhes estao em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Estrutura do projeto

```text
WtcProject/
  README.md
  LICENSE
  .env.example
  .gitignore
  docs/
    ARCHITECTURE.md
    screenshots/
  wtc-api/
    Controllers/
    Services/
    Data/
    Models/
    Contracts/
    Options/
    docker-compose.yml
  wtc-app/
    app/
    components/
    lib/
    assets/
```

## Backend

API RESTful desenvolvida com ASP.NET Core.

Recursos principais:

- Autenticacao JWT.
- Roles de usuario.
- Organizacao por controllers, services, repositories e models.
- Repositorios em memoria para desenvolvimento local.
- Repositorios MongoDB para persistencia.
- OpenAPI em ambiente de desenvolvimento.
- Integracao com IA para geracao de campanhas.

Endpoints principais:

| Metodo | Rota | Descricao |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Cadastro de usuario |
| `POST` | `/api/auth/login` | Login e geracao de token JWT |
| `GET` | `/api/auth/me` | Dados do usuario autenticado |
| `PUT` | `/api/auth/me` | Atualizacao de perfil |
| `GET` | `/api/messages/users` | Usuarios disponiveis para conversa |
| `GET` | `/api/messages/conversations` | Lista de conversas |
| `POST` | `/api/messages/conversations` | Inicia conversa |
| `POST` | `/api/messages/conversations/{id}/messages` | Envia mensagem |
| `GET` | `/api/messages/campaigns` | Lista campanhas |
| `POST` | `/api/messages/campaigns` | Cria campanha |
| `POST` | `/api/ai/campaign-draft` | Gera rascunho de campanha com IA |

## Mobile

Aplicativo mobile desenvolvido com React Native e Expo.

Telas principais:

- Login.
- Cadastro.
- Lista de campanhas.
- Criacao de campanha.
- Geracao de banner/campanha com IA.
- Lista de conversas.
- Conversa individual.
- Adicao de cliente.
- Configuracoes de perfil.

## Inteligencia artificial

O backend possui um servico dedicado para geracao de rascunhos de campanhas. A API pode operar em dois modos:

- `demo`: gera respostas locais para desenvolvimento sem depender de chave externa.
- `openai`: usa a OpenAI Responses API para gerar campanhas em formato estruturado.

Variaveis relacionadas:

```env
AI_PROVIDER=demo
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

## Como executar

### 1. Backend

```powershell
cd wtc-api
dotnet run
```

Para executar com MongoDB local:

```powershell
cd wtc-api
docker compose up -d mongodb
dotnet run
```

Em desenvolvimento, tambem e possivel usar os repositorios em memoria configurando `UseInMemoryAuth`.

### 2. Mobile

```powershell
cd wtc-app
npm install
npx expo start
```

Configure a URL da API no arquivo `.env` do app:

```env
EXPO_PUBLIC_API_URL=http://localhost:5030
```

## Variaveis de ambiente

Use os arquivos de exemplo como referencia:

- [.env.example](.env.example)
- [wtc-app/.env.example](wtc-app/.env.example)

## Scripts uteis

Backend:

```powershell
cd wtc-api
.\tools\test-auth.ps1
.\tools\test-register.ps1
.\tools\start-api-local.ps1
```

Mobile:

```powershell
cd wtc-app
npm run lint
npx tsc --noEmit
```

## Diferenciais tecnicos

- API RESTful com ASP.NET Core.
- Autenticacao JWT com controle de roles.
- Arquitetura em camadas.
- Separacao entre controllers, services, repositories e contracts.
- Persistencia com MongoDB.
- OpenAPI para documentacao dos endpoints.
- App mobile com Expo Router.
- Integracao com IA para geracao de campanhas.
- Scripts locais para facilitar testes e execucao.
- Estrutura preparada para apresentacao em portfolio.

## Screenshots

Adicione prints do app em `docs/screenshots/` e referencie aqui.

Sugestao de imagens:

- `login.png`
- `register.png`
- `campaigns.png`
- `create-campaign.png`
- `ai-campaign.png`
- `messages.png`
- `settings.png`

## Licenca

Este projeto esta sob a licenca MIT. Consulte [LICENSE](LICENSE).
