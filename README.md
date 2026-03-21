# VC Wallet Frontend

This Expo app consumes a backend API for Verifiable Credentials management.

## Start App

```bash
npm install
npm run start
```

## Configure App API URL

Create `.env` in project root:

```bash
EXPO_PUBLIC_API_BASE_URL=http://your-backend-url/api
```

Notes:
- Android emulator usually needs `http://10.0.2.2:port/api` to reach the host machine.
- Physical devices need your machine LAN IP or a public URL.
