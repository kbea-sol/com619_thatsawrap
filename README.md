<<<<<<< Updated upstream
# com619_thatsawrap
=======
# com619_thatsawrap

## Development Environment Setup

### VSCode

Run the following tasks in order:

1. **Generate Dev Secrets**

   `Ctrl+Shift+P → Run Task → Generate Dev Secrets`

   Populates the project with the required environment variables.

2. **Reload Database**

   `Ctrl+Shift+P → Run Task → Reload Database`

   Repopulates the development database.

   **If this task fails**, the existing environment may need to be removed before retrying. Run:

   `Ctrl+Shift+P → Run Task → Delete Environment`

   **Warning:** This performs a full Docker environment wipe, including deletion of the existing database and all its data.

   After cleanup, run **Generate Dev Secrets** and **Reload Database** again.

### Manual Configuration

Alternatively, example environment files are provided for manual configuration.

The database can be repopulated directly by running:

`db/scripts/reloadSchema.sh`

## Launching the Application

### VSCode

Once the development environment is configured, use the following tasks to manage the Docker containers:

- **Start:** `Ctrl+Shift+P → Run Task → Launch Compose`
- **Stop:** `Ctrl+Shift+P → Run Task → Stop Compose`

### Manual

**Start Containers**

```bash
docker compose -f compose.dev.yaml up -d --build
```

**Stop Containers**
```bash
docker compose -f compose.dev.yaml down
```

## Troubleshooting

**'\r' not found**

Shell scripts may fail to execute if windows-style (CRLF) line endings are used.
This can be fixed by changing 'CRLF' in the bottom-right of VSCode to 'LF'.
