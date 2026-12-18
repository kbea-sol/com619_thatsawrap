```mermaid

flowchart TB

    subgraph DEV["LOCAL DEVELOPMENT"]
        direction TB

        Browser["Developer Browser"]

        subgraph DN["Nginx Container - nginx:alpine"]
            NCONF["nginx_template.conf<br/>Reverse proxy configuration"]
        end

        subgraph DF["Frontend Container - node:22"]
            VITE["Node.js / npm"]
            DEVSERVER["Frontend development server<br/>Port 3000"]
            VITE --> DEVSERVER
        end

        subgraph DB["Backend Container - thatsawrap/backend"]
            PYDEV["Python"]
            APIDEV["src/server.py<br/>Port 3001"]
            PYDEV --> APIDEV
        end

        subgraph DDB["Database Container - postgres:17"]
            PGDEV[("thatsawrap")]
        end

        FS["Host filesystem<br/>frontend/ and backend/"]

        Browser -->|"HTTP :8000"| NCONF
        NCONF -->|"Frontend requests"| DEVSERVER
        NCONF -->|"API requests :3001"| APIDEV
        APIDEV -->|"PostgreSQL :5432"| PGDEV

        FS -.->|"Frontend Directory Mounted"| DEVSERVER
        FS -.->|"Backend Directory Mounted"| APIDEV
    end

    subgraph E2E["E2E TESTING"]
        direction TB

        PW["Playwright Container"]

        subgraph EF["Frontend + Nginx Container"]
            ENGINX["Nginx"]
            STATIC["Built frontend files<br/>/usr/share/nginx/html"]
            ECONF["nginx_template.prod.conf"]
            ENGINX --> STATIC
            ENGINX --> ECONF
        end

        subgraph EB["Backend Container"]
            PYTEST["Python 3.12"]
            APIE2E["src/server.py<br/>Port 3001"]
            PYTEST --> APIE2E
        end

        subgraph EDB["Database Container - postgres:17"]
            PGTEST[("Test database")]
        end

        PW -->|"HTTP localhost:80"| ENGINX
        ENGINX -->|"API reverse proxy"| APIE2E
        APIE2E -->|"PostgreSQL :5432"| PGTEST
        PW -.->|"E2E database access"| PGTEST
    end


    subgraph PROD["PRODUCTION"]
        direction TB

        USER["Application User"]

        subgraph PF["Frontend + Nginx Container"]
            PN["Nginx Alpine"]
            PSTATIC["Built Vite frontend<br/>Static files"]
            PCONF["nginx_template.prod.conf"]
            PN --> PSTATIC
            PN --> PCONF
        end

        subgraph PB["Backend Container"]
            PYP["Python 3.12-slim"]
            API["src/server.py<br/>Port 3001"]
            PYP --> API
        end

        AZDB[("Azure Database for PostgreSQL<br/>Managed database service")]

        USER -->|"HTTP / HTTPS"| PN
        PN -->|"API reverse proxy"| API
        API -->|"PostgreSQL connection"| AZDB
    end


```