# ThatsAWrap - Windows Local Development Setup

## Required Dependencies

1. Node.js 22
   https://nodejs.org/en/download

2. Python (version compatible with backend requirements)
   https://www.python.org/downloads/windows/

3. PostgreSQL 17
   https://www.postgresql.org/download/windows/

4. Git for Windows (recommended)
   https://git-scm.com/downloads/win

5. PowerShell 5.1 or later
   Included with Windows.

Additional requirements:
- npm (included with Node.js)
- pip (included with Python)
- pg_isready (PostgreSQL command-line tools)
- psql (PostgreSQL command-line tools)

Docker, Docker Desktop, Nginx and WSL are NOT required.

## Project Configuration

### Frontend

Location: frontend/

Install dependencies:

    cd frontend
    npm install

Frontend runs on:
    http://localhost:3000

### Backend

Location: backend/

Create virtual environment:

    python -m venv .venv

Activate virtual environment:

    .\.venv\Scripts\Activate.ps1

Install dependencies:

    pip install -r requirements.txt

Backend runs on:
    http://localhost:3001

### PostgreSQL

Install PostgreSQL 17 as a Windows service.

Download:
https://www.postgresql.org/download/windows/

Configuration:

    Host: localhost
    Port: 5432
    Database: thatsawrap
    User: postgres
    Password: Defined in .env

Ensure PostgreSQL is running and its command-line tools (psql and pg_isready)
are available in PATH.

#### Database Setup

Run the database setup script from the project root:

    .\db\scripts\setup-db.ps1

This script handles:

- Creating the thatsawrap database if it doesn't exist.
- Dropping existing database objects.
- Creating database types.
- Recreating database tables.
- Populating the database with initial data.

Note: Running this script resets the existing database contents.

Check any SQL scripts referencing Docker paths such as /images and adjust for Windows.

## Vite Configuration

Add near the top of vite.config.js, after imports:

    const backendTarget =
      process.env.VITE_BACKEND_TARGET || 'http://127.0.0.1:3001';

Add to the existing server configuration:

    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,

      proxy: {
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          ws: true,
        },
        '/docs': {
          target: backendTarget,
        },
        '/redoc': {
          target: backendTarget,
        },
        '/openapi.json': {
          target: backendTarget,
        },
      },
    },

Preserve all existing React SWC, JSX and Vitest configuration.

## Environment Variables

Keep the existing .env file in the project root.

The startup script loads its variables into the backend process.

Local backend target:

    VITE_BACKEND_TARGET=http://127.0.0.1:3001

Docker backend target, if needed:

    VITE_BACKEND_TARGET=http://backend:3001

## Startup

Create startup.ps1 in the project root.

The script should:

1. Load .env.
2. Start PostgreSQL if necessary.
3. Wait for PostgreSQL to become available.
4. Start the Python backend.
5. Start the Vite frontend.

Run from the project root:

    Set-ExecutionPolicy -Scope Process Bypass
    .\startup.ps1

## Local URLs

Frontend:
    http://localhost:3000

Backend:
    http://localhost:3001

API:
    http://localhost:3000/api

Swagger documentation:
    http://localhost:3000/docs

ReDoc:
    http://localhost:3000/redoc

OpenAPI schema:
    http://localhost:3000/openapi.json

PostgreSQL:
    localhost:5432

## Removed Dependencies

- Docker
- Docker Compose
- Nginx
- Node Docker image
- Python Docker image
- PostgreSQL Docker image

Vite replaces Nginx for local development API proxying.

## Final Verification

- Node.js 22 installed.
- Python installed.
- PostgreSQL 17 installed.
- PostgreSQL service running.
- pg_isready available in PATH.
- Frontend npm dependencies installed.
- Backend virtual environment created.
- Backend pip dependencies installed.
- Database created and initialised.
- .env configured.
- Backend listening on port 3001.
- Frontend listening on port 3000.
- API proxy working.
- Image uploads working.
- React hot reload working.