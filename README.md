# VC Wallet Frontend

This Expo app consumes a backend API described in [`api/system.yaml`](api/system.yaml) (OpenAPI 3.0.3).

## Start App

```bash
npm install
npm run start
```

## Run Mock Backend From Swagger

```bash
npm run mock:api
```

This starts a mock API at `http://localhost:4010` using your OpenAPI contract.

## Configure App API URL

Create `.env` in project root:

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:4010/api
```

Notes:
- Android emulator usually needs `http://10.0.2.2:4010/api`.
- Physical devices need your machine LAN IP, for example `http://192.168.1.8:4010/api`.

## Generate API Types

```bash
npm run types:api
```

This generates TypeScript definitions at `src/services/api/generated.ts`.
