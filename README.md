# CodeBharat Privacy Governance

## Run locally

Set up dependencies if this checkout has not been installed yet:

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Set-Location frontend
npm install
Set-Location ..
```

On a fresh checkout, build the disposable synthetic dataset once:

```powershell
.\.venv\Scripts\python.exe test_seed_app\seed.py
```

Only run the seed script when `test_seed_app\shop.db` is absent or you intend
to reset the generated test data; it rebuilds that database and its data files.

Open three terminals at the project root.

1. Start the synthetic seed app on port 8000:

   ```powershell
   .\.venv\Scripts\python.exe test_seed_app\app.py
   ```

2. Start the shared FastAPI API on port 8001:

   ```powershell
   .\.venv\Scripts\uvicorn.exe backend.main:app --reload --host 127.0.0.1 --port 8001
   ```

3. Start the frontend:

   ```powershell
   Set-Location frontend
   npm run dev
   ```

   Open the Vite URL printed in the terminal (normally
   `http://localhost:5173`). The frontend API base defaults to
   `http://127.0.0.1:8001`; set `VITE_API_BASE_URL` to override it. The API
   allows the default Vite origins `http://localhost:5173` and
   `http://127.0.0.1:5173`; configure more using the comma-separated
   `CODEBHARAT_CORS_ORIGINS` environment variable.

The shared SQLAlchemy engine uses `backend.config.DB_PATH`, which defaults to
the synthetic `test_seed_app\shop.db`. Override the dataset using
`CODEBHARAT_DATA_ROOT`. The original `seed_app` directory is deliberately
excluded by the safety check.

## Checks

```powershell
.\.venv\Scripts\python.exe -m pytest backend\tests -q
Set-Location frontend
npm run build
```

## Safety limitations

- Erasure requests provide a preview and tracking only; no data is deleted.
- Incident status updates fail closed with HTTP 503 until the repository's
  existing authentication dependency, authenticated identity field, and
  authorized role are available. No replacement authentication system is
  included.
- Only the `marketing_sms` consent purpose currently has an approved field
  mapping (`phone`).
