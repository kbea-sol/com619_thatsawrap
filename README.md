# com619_thatsawrap

## Environment Overview

The project has four separate Docker environments:

- **Development (`compose.dev.yaml`):** Used for day-to-day development, with frontend and backend source code mounted for live changes.
- **E2E Development (`compose.e2e.yaml`):** Runs the frontend and backend using development images and mounted source code. Used for E2E testing during development.
- **E2E Production (`compose.e2e-prod.yaml`):** Runs the built production images against a test database. Used to verify production images and run E2E tests in the CI/CD pipeline.
- **Production Simulation (`compose.prod.yaml`):** Runs the production application locally using production-built images and a local database.

## Development Environment Setup

### VSCode

Run the following tasks in order:

1. **Generate Dev Secrets**

   `Ctrl+Shift+P → Run Task → Generate Dev Secrets`

   Generates and populates the required development environment secrets.

2. **Reload Database**

   `Ctrl+Shift+P → Run Task → Reload Database`

   Repopulates the development database

   **If this task fails**, the existing Docker environment may need to be removed before retrying.

   Run:

   `Ctrl+Shift+P → Run Task → Delete Dev Environment`

   **Warning:** This performs a full Docker environment cleanup, including deletion of the development database and its data.

   After cleanup, run **Generate Dev Secrets** and **Reload Database** again.

### Manual Configuration

Alternatively, example environment files are provided for manual configuration.

The database can be repopulated directly by running:

```bash
db/scripts/reloadSchema.sh
```

## Launching the Application

### VSCode

Once the development environment is configured, use the following tasks to manage the Docker containers:

- **Start:** `Ctrl+Shift+P → Run Task → Launch Dev Environment`
- **Stop:** `Ctrl+Shift+P → Run Task → Stop Dev Environment`
- **Restart:** `Ctrl+Shift+P → Run Task → Restart Dev Environment`
- **Delete:** `Ctrl+Shift+P → Run Task → Delete Dev Environment`

### Manual

**Start Containers**

```bash
docker compose -f compose.dev.yaml up -d --build --remove-orphans
```

**Stop Containers**

```bash
docker compose -f compose.dev.yaml down
```

## Testing

The project provides VSCode tasks for managing the E2E testing environment:

- **Start:** `Launch E2E Test Environment`
- **Stop:** `Stop E2E Test Environment`
- **Restart:** `Restart E2E Test Environment`
- **Run Tests:** `Run E2E Tests`

These tasks use `compose.e2e.yaml` and execute the end-to-end tests using Playwright.

## Troubleshooting

**'\r' not found**

Shell scripts may fail to execute if Windows-style (CRLF) line endings are used.

This can be fixed by changing `CRLF` to `LF` using the line-ending selector in the bottom-right corner of VSCode.

## Release Process

For instructions on preparing and deploying a release, see [RELEASE.md](./RELEASE.md).
