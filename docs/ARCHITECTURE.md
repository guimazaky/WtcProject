# Arquitetura

Este documento resume a organizacao tecnica do WTC Project.

## Visao geral

```text
Usuario
  |
  v
App Mobile React Native / Expo
  |
  v
API REST ASP.NET Core
  |
  v
Services
  |
  v
Repositories
  |
  v
MongoDB
```

## Frontend mobile

O app mobile fica em `wtc-app/` e usa React Native com Expo.

Responsabilidades principais:

- Exibir as telas de autenticacao.
- Manter a sessao do usuario.
- Consumir a API REST.
- Permitir criacao e visualizacao de campanhas.
- Permitir conversas e envio de mensagens.
- Acionar o fluxo de geracao de campanhas com IA.

Organizacao principal:

```text
wtc-app/
  app/              Rotas e telas do Expo Router
  components/       Componentes compartilhados
  lib/              Cliente de API, sessao e mensagens
  assets/           Imagens e recursos visuais
```

## Backend

O backend fica em `wtc-api/` e usa ASP.NET Core.

Responsabilidades principais:

- Expor endpoints REST.
- Autenticar usuarios com JWT.
- Controlar acesso por roles.
- Aplicar regras de negocio.
- Persistir dados no MongoDB.
- Gerar campanhas com IA.

Organizacao principal:

```text
wtc-api/
  Controllers/      Entrada HTTP da aplicacao
  Services/         Regras de negocio
  Data/             Interfaces e implementacoes de repositorios
  Models/           Entidades do dominio
  Contracts/        Requests e responses da API
  Options/          Configuracoes tipadas
  tools/            Scripts auxiliares
```

## Fluxo de autenticacao

```text
Cadastro/Login
  |
  v
AuthController
  |
  v
AuthService
  |
  v
PasswordHasher + JwtTokenService
  |
  v
JWT retornado para o app
```

O token JWT e enviado pelo app no header:

```http
Authorization: Bearer <token>
```

## Roles

O projeto trabalha com dois papeis principais:

- `operador`: pode acessar fluxos administrativos e geracao de campanhas com IA.
- `cliente`: pode acessar fluxos de cliente.

## Fluxo de IA

```text
Operador envia prompt
  |
  v
AiController
  |
  v
AiCampaignService
  |
  v
Modo demo ou OpenAI Responses API
  |
  v
Rascunho estruturado de campanha
```

O servico retorna um objeto com:

- titulo;
- descricao;
- categoria;
- detalhes;
- URL;
- imagem.

## Banco de dados

O projeto usa MongoDB para persistencia.

Principais colecoes esperadas:

- usuarios;
- conversas;
- mensagens;
- campanhas.

Em desenvolvimento, o backend tambem pode usar repositorios em memoria para facilitar testes locais sem Docker.

## Decisoes tecnicas

- A API foi separada em camadas para facilitar manutencao.
- Os contratos da API foram isolados em `Contracts/`.
- A autenticacao usa JWT Bearer por ser simples de integrar com apps mobile.
- O MongoDB foi escolhido pela flexibilidade para mensagens, campanhas e conversas.
- O fluxo de IA possui modo demo para permitir demonstracao do projeto sem chave externa.
