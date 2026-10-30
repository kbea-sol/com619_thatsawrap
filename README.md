# com619_thatsawrap

## Environment Setup

### VSCode

The development environment can be setup by running the 'Generate Dev Secrets' task.

`ctrl+shift+p -> Run Task -> Generate Dev Secrets`

This will populate all required env variables in the project.

### Manual Configuration

Optionally, example env files have been preserved for manual configuration.

## Launching the application

### VSCode

Docker compose can be used to launch the project. Tasks have been setup to start and stop containers easily.

`ctrl+shift+p -> Run Task -> Launch Compose/Stop Compose`

### Manual

**Start Containers**

```docker compose -f compose.dev.yaml up -d --build```

**Stop Containers**

```docker compose -f compose.dev.yaml down ```  