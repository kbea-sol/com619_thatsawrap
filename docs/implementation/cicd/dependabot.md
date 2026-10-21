# Dependabot

## About

Dependabot is used within the project to perform automated vulnerability scans on used packages, ensuring that our dependencies are up to date. 

It's common for vulnerabilities in installed packages to open an attack vector for potential threat actors, so this acts as a notification for us to maintain up-to-date dependencies. This gives added protection against attacks (e.g. RCE, cross-site scripting attacks, etc.) which would be relevant within a live environment. 

## Configuration

Our current configuration performs a daily scan on docker, npm, pip, and github-actions dependencies. This configuration should be modified if/when our chosen stack changes.