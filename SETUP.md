# com619_thatsawrap

Recipe sharing app. React frontend, FastAPI backend, Postgres database.

Two ways to run it locally: Docker (easiest, however you will need a device with a minimum of 16GB of RAM) or natively with uvicorn + node (lighter, but you need to run postgres manually).

## With Docker

Needs Docker Desktop.

Copy .env.example to .env and set POSTGRES_PASSWORD. The password in DATABASE_URL has to match it (the default option A url already points at the compose db, so you only need to change the password).

Run the command:
```docker compose -f compose.dev.yaml up -d --build```

The app is at http://localhost:8000 (nginx in front). The frontend is on 3000 and the backend api on 8001 if you want them directly. The db is on 127.0.0.1:5432 for psql/pgAdmin.

To stop, run the command:  
```docker compose -f compose.dev.yaml down ```  
(add -v to wipe the database as well)

## Without Docker (uvicorn + node)

Needs Python 3 and Node 22 installed.

You still need a Postgres database. Easiest options:

- Install Postgres on your machine: `winget install PostgreSQL.PostgreSQL.17` (or the installer from postgresql website). Remember the password you set for the postgres user during install, then:
  `psql -U postgres -c "CREATE DATABASE thatsawrap;"`
- Or use Azure, see option B in .env.example (url needs ?sslmode=require on the end). However for most of development, it is unlikely you will use this

Either way, your DATABASE_URL is postgresql://postgres:<password>@localhost:5432/thatsawrap

**IMPORTANT:** .env is only read by docker compose. Running natively you have to set the env vars in your shell instead:

```
$env:DATABASE_URL = 'postgresql://postgres:password@localhost:5432/thatsawrap'
$env:DEBUG = 'true'   # auto-reload
```

Backend (from the backend folder):

```
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

python src/server.py
```

Api runs on http://localhost:3001

Frontend (from the frontend folder, in another terminal):

```
npm install
npm start
```

App runs on http://localhost:3000

Note: nginx isn't running in this setup. In Docker it forwards /api requests to the backend for you, so natively the frontend needs to call http://localhost:3001/api directly.

Also: the scripts in db/init only run automatically for the Docker database. On a native install run them by hand once they exist:
`psql -U postgres -d thatsawrap -f db\init\<script>.sql`
