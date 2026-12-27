# Interview Prep (Windows / PowerShell)
Needs Python 3.11+ and Node 20.9+.

## 1. Backend
    cd backend
    py -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    copy .env.example .env      # PowerShell; edit the values
    uvicorn app.main:app --reload

In Git Bash, use `source .venv/Scripts/activate` to activate the virtual environment and `cp .env.example .env` to create the `.env` file.

## 2. Frontend (new terminal, from the project root)
    cd web
    npm install
    npm run types               # backend must be running
    npm run dev

Ensure `web/.env.local` contains `API_URL=http://localhost:8000`.
Re-run `npm run types` after any schema change. Commit requirements and package-lock.
Interview experiences are shared with signed-in users; only the person who added an entry can edit or remove it.
For production: PostgreSQL (DATABASE_URL), Alembic migrations, HTTPS, login rate limiting.
