## Workflow Architecture

### About

This directory contains the GitHub Actions workflows used to drive the project's CI/CD processes.

### Structure

Workflows are organised into reusable components and top-level workflows.

### Reusable Components

Files following the component_*.yml naming convention are intended to be reusable tasks within higher-level workflows. This approach aims to reduce duplication by allowing common tasks to be shared across multiple workflows.

### Top-Level Workflows

Files that do not follow the component_*.yml naming convention define top-level workflows. These workflows establish the events that trigger execution and coordinate the relevant components and their dependencies.

### Maintenance

New workflows should follow this architecture where practical to promote reuse and maintainability. Where doing so would introduce significant complexity, developer discretion is encouraged.
