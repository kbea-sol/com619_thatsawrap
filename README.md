# com619_thatsawrap

## Configuration Local

### Docker

Needs Docker Desktop.

Copy .env.example to .env and set POSTGRES_PASSWORD. The password in DATABASE_URL has to match it (the default option A url already points at the compose db, so you only need to change the password).

Run the command:
```docker compose -f compose.dev.yaml up -d --build```

The app is at http://localhost:8000 (nginx in front). The frontend is on 3000 and the backend api on 8001 if you want them directly. The db is on 127.0.0.1:5432 for psql/pgAdmin.

To stop, run the command:  
```docker compose -f compose.dev.yaml down ```  
(add -v to wipe the database as well)

### Backend

- Copy `backend/.envexample` to `backend/.env`.
- Configure `LOGIN_SECRET_KEY` and `LOGIN_DUMMY_HASH` using `openssl rand -hex 32` to generate secrets.