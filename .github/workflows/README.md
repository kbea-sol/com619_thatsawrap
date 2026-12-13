## Workflow Architecture

### About

This directory contains the GitHub Actions workflows responsible for the project's CI/CD processes.

### Structure

Workflows are organised into reusable components and top-level workflows.

### Reusable Components

Files following the `component_*.yml` naming convention define reusable tasks, including building, testing, linting and publishing release images.

These components minimise duplication and allow common tasks to be shared across multiple workflows.

### Top-Level Workflows

Files that do not follow the `component_*.yml` naming convention define top-level workflows. These establish execution triggers and coordinate reusable components and their dependencies.

Current workflows include:

- **Pull Request:** Builds and tests the application, with linting running independently.
- **Main:** Runs linting when changes are pushed to the main branch.
- **Release:** Builds and tests the application before publishing versioned images to GitHub Container Registry (GHCR).
- **Deploy to Test:** Manually deploys a selected release to the Azure test environment by transferring images from GHCR to Azure Container Registry (ACR).
- **Deploy to Live:** Manually deploys a selected release to the Azure live environment by transferring images from GHCR to Azure Container Registry (ACR).

### Workflow Dependencies

Job dependencies are managed using GitHub Actions' `needs` keyword. This ensures dependent jobs only execute following successful completion of their prerequisites, while independent jobs can run concurrently.

### Maintenance

New workflows should follow this architecture where practical to promote reuse and maintainability. Where doing so would introduce significant complexity, developer discretion is encouraged.