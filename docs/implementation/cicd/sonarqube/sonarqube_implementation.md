## SonarQube

See `docs/implementation/cicd/sonarqube/sonarqube_installation.zip` for the server-side deployment scripts and configuration.

### 1. Architecture

SonarQube runs on an Ubuntu virtual machine hosted by Microsoft Azure. Docker Compose manages SonarQube, PostgreSQL and Nginx. Nginx provides web access over HTTP/HTTPS, while GitHub Actions submits code analysis results to SonarQube.

```mermaid
flowchart TD
    Dev[Developer] --> GH[GitHub Repository]
    GH --> WF[Calling GitHub Actions Workflow]
    WF -->|Analysis results| SQ

    Browser[Browser] --> N[Nginx Reverse Proxy]
    N -->|HTTP :9000 over Docker network| SQ
    SQ --> DB[(PostgreSQL 16)]

    subgraph Azure["Azure Ubuntu VM"]
        subgraph Docker["Docker Network: proxy"]
            N
            SQ[SonarQube + Community Branch Plugin]
            DB
        end
        C[Certbot] -. Manages certificates .-> TLS[TLS Certificates]
        TLS -. Read-only mount .-> N
    end
```

### 2. VM Initialisation

The initialisation scripts:

- Install Docker Engine and the Docker Compose plugin from Docker's official Ubuntu repository.
- Enable Docker and create the external Docker network `proxy` if it does not exist.
- Create and activate a 6 GB swap file.
- Install Certbot and request a TLS certificate using manual DNS-01 validation.

SSH key authentication provides administrative access to the VM.

### 3. Docker Compose Deployment

All three services connect to the external Docker network `proxy` and use the `unless-stopped` restart policy.

| Service     | Configuration                                                                                      |
| ----------- | -------------------------------------------------------------------------------------------------- |
| `postgres`  | PostgreSQL 16, configured using environment variables, with a health check and persistent storage. |
| `sonarqube` | `mc1arke/sonarqube-with-community-branch-plugin:latest`, connected to PostgreSQL through JDBC.     |
| `nginx`     | `nginx:latest`, publishing host ports 80 and 443.                                                  |

SonarQube waits for PostgreSQL to become healthy before starting. Its port 9000 is exposed to connected containers but is not published directly on the VM.

#### Configuration and persistence

The `.env` file provides `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB`. These configure the database and SonarQube's JDBC connection.

Docker named volumes persist application data:

| Volume                 | Purpose                           |
| ---------------------- | --------------------------------- |
| `postgres_data`        | PostgreSQL database files.        |
| `sonarqube_data`       | SonarQube data.                   |
| `sonarqube_extensions` | SonarQube extensions and plugins. |
| `sonarqube_logs`       | SonarQube logs.                   |

### 4. Nginx and HTTPS

Nginx acts as the reverse proxy for SonarQube, with TLS termination at the proxy.

- `10-http.conf` redirects HTTP requests to HTTPS for `wrapsonar.spaincentral.cloudapp.azure.com`.
- `20-https.conf` handles HTTPS requests, using the Certbot certificate and private key under `/etc/letsencrypt/live/wrapsonar.spaincentral.cloudapp.azure.com/`.
- Requests are forwarded to `http://sonarqube:9000` over the shared Docker network.
- TLS 1.2 and TLS 1.3 are enabled.

The Docker Compose configuration mounts `/home/sonar/nginx` to `/etc/nginx` and `/etc/letsencrypt` to `/etc/letsencrypt`, both read-only.

### 5. GitHub Integration

A GitHub App provides repository integration. It is restricted to this project, with the following permissions:

- **Read:** Administration and metadata.
- **Read and write:** Checks, code and pull requests.

#### GitHub Actions workflow

The reusable `SonarQube` workflow is invoked through `workflow_call` by another workflow. It runs on `ubuntu-latest` and performs the following steps:

1. Checks out the repository using `actions/checkout` v4.3.1, pinned to a commit SHA, with `fetch-depth: 0`.
2. Runs `SonarSource/sonarqube-scan-action` v6.0.0, also pinned to a commit SHA.
3. Authenticates with the server using the `SONAR_TOKEN` and `SONAR_HOST_URL` secrets.
4. Submits analysis results to SonarQube.

### 6. Swap File

Swap space is required due to the limitations that arise from using a Student License.

These VMs are restricted to having 1GB of RAM, which is not sufficient for the configuration used here.

To bypass this, we use a large swap space (virtual memory on-disk) as a replacement to physical RAM. This comes at a cost of performance, but it is not expected that this will cause issues on this deployment.
