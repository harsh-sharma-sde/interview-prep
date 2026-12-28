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

## 3. Test both Docker images locally

Build the backend and frontend images:

```powershell
cd C:\Users\Asus\Desktop\interview-prep\backend
docker build -t interview-prep-api .

cd C:\Users\Asus\Desktop\interview-prep\web
docker build -t interview-web .
```

Create a Docker network and start both containers:

```powershell
docker network create interview-prep-test

docker run -d --name interview-api `
  --network interview-prep-test `
  --env-file C:\Users\Asus\Desktop\interview-prep\backend\.env `
  -p 8000:8000 `
  interview-prep-api

docker run -d --name interview-web `
  --network interview-prep-test `
  -e API_URL=http://interview-api:8000 `
  -p 3001:3000 `
  interview-web
```

Verify the containers and backend:

```powershell
docker ps
Invoke-RestMethod http://localhost:8000/openapi.json
```

Open `http://localhost:3001` in the browser. Use an Incognito/private window if an extension is modifying the page HTML.

Stop and remove the test containers and network:

```powershell
docker rm -f interview-web interview-api
docker network rm interview-prep-test
```
