# Frontend

The React/Vite frontend uses `VITE_API_BASE_URL` to reach the shared API.
It defaults to `http://127.0.0.1:8001`; copy `.env.example` to `.env.local`
only when you need a different API address.

Run the API and synthetic seed app first as described in the project
[README](../README.md), then start Vite:

```powershell
npm run dev
```

Validate the frontend with:

```powershell
npm run build
npm run lint
```
