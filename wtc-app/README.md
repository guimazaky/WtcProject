# WTC App

Aplicativo mobile desenvolvido com React Native e Expo para gestao de campanhas, clientes e mensagens do WTC Project.

## Funcionalidades

- Login e cadastro de usuarios.
- Sessao autenticada integrada com a API.
- Listagem e criacao de campanhas.
- Geracao de campanhas com apoio de IA.
- Lista de conversas e mensagens.
- Conversa individual.
- Cadastro de clientes.
- Tela de configuracoes do usuario.

## Tecnologias

- React Native.
- Expo.
- Expo Router.
- TypeScript.
- NativeWind.

## Como executar

Instale as dependencias:

```bash
npm install
```

Configure a URL da API:

```env
EXPO_PUBLIC_API_URL=http://localhost:5030
```

Inicie o app:

```bash
npx expo start
```

## Scripts

```bash
npm run lint
npx tsc --noEmit
```

## Estrutura

```text
wtc-app/
  app/          Telas e rotas
  components/   Componentes compartilhados
  lib/          Cliente de API, sessao e mensagens
  assets/       Imagens e recursos visuais
```

## Backend

Este app consome a API localizada em `../wtc-api`.
