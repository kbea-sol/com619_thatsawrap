# SonarQube Setup and Deployment on Microsoft Azure

## 1. Overview

This document outlines the process used to deploy a SonarQube server on Microsoft Azure, including virtual machine provisioning, SSH access, network configuration, Docker deployment, HTTPS configuration, and GitHub integration.

Please note that the example nginx configuration and docker startup scripts have been provided at 'docs/research/hosting/sonar_example.zip' for further setup information.

### 1.1. Architecture

The deployment consists of the following components:

- **Microsoft Azure:** Hosts the virtual machine.
- **Ubuntu:** Provides the operating system.
- **Docker:** Runs SonarQube Community Edition and Nginx in separate containers.
- **Nginx:** Acts as a reverse proxy, routing incoming traffic to SonarQube.
- **Certbot:** Obtains and manages SSL/TLS certificates.
- **GitHub App:** Connects SonarQube to GitHub.
- **GitHub Actions:** Triggers automated SonarQube analysis on pull requests.

The following diagram illustrates the high-level architecture.

```mermaid
flowchart TD
    A[Developer] --> B[GitHub Repository]
    B --> C[Pull Request]
    C --> D[GitHub Actions Workflow]
    D -->|Submit analysis results| E[SonarQube Server]

    I[Developer Browser] -->|HTTPS| G[Nginx Reverse Proxy]

    subgraph Azure["Microsoft Azure Virtual Machine"]
        G -->|Docker network| F[SonarQube Community Edition Container]
        H[Certbot] -. Obtains and renews certificates .-> J[TLS Certificates]
        J -. Used by .-> G
    end
```

Note: This diagram represents the logical components of the deployment. The actual traffic flow depends on the Nginx configuration, certificate management, and GitHub Actions workflow.

---

## 2. Azure Server Provisioning

### 2.1. Create a Microsoft Azure account

Create or access a Microsoft Azure account with permission to provision virtual machines.

Available resources depend on the subscription type. Student subscriptions may restrict access to certain VM sizes, images, and marketplace offerings.

### 2.2. Find a suitable Ubuntu image

Azure Cloud Shell provides access to the Azure CLI, which can be used to find available virtual machine images.

This project uses Ubuntu-based images published by Canonical.

Run the following command in Azure Cloud Shell:

```bash
az vm image list --publisher Canonical
```

Review the available images and select an appropriate Ubuntu image.

Important considerations:

- Image availability varies by region.
- Certain images and VM configurations may be restricted by the subscription.
- Marketplace images may introduce additional costs.
- The availability of an image does not guarantee that the associated VM configuration is permitted under a student subscription.

### 2.3. Create the virtual machine

Navigate to:

`Azure Portal -> Virtual Machines -> Create -> Azure virtual machine`

Configure the following settings.

| Setting         | Configuration                       | Notes                                                                                                                                                |
| --------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resource group  | Create a new resource group         | Use a descriptive name for easier resource management.                                                                                               |
| Region          | Preferably a European region        | Availability depends on the subscription.                                                                                                            |
| Image           | Ubuntu image published by Canonical | Select a compatible image.                                                                                                                           |
| VM size         | Approximately 2 vCPUs and 8 GB RAM  | A starting point for lightweight workloads.                                                                                                          |
| Example VM size | `standard B2ats_v2`                 | Check regional availability, architecture compatibility, and subscription restrictions. Ensure this is covered in student subscription to avoid fees |
| Authentication  | SSH public key                      | Preferred over password-based SSH authentication.                                                                                                    |
| Username        | Choose a suitable username          | This is the account used to connect to the VM.                                                                                                       |
| Inbound ports   | Allow SSH (TCP 22)                  | Restrict access to trusted IP addresses where possible.                                                                                              |

The suggested VM configuration is a starting point rather than a guaranteed minimum. Actual resource requirements depend on repository size, analysis frequency, concurrent workloads, and database configuration.

### 2.4. Generate and download the SSH private key

When configuring SSH authentication, Azure can generate a key pair or accept an existing public key.

If Azure generates a key pair, download the private key file (.pem) when prompted.

The private key will be used to authenticate SSH connections to the VM.

Important considerations:

- Store the private key securely.
- Do not commit the key to a Git repository.
- Do not share the private key with other users.
- If the key is lost, access generally needs to be recovered through an administrative mechanism or a replacement key.

### 2.5. Configure the VM's network settings

After the VM has been created, additional network configuration may be required.

### DNS configuration

- In the VM overview, configure a DNS name if a hostname is required for public access.
  - For example, the original test server used `wrapsonar` as its DNS label.
  - The full hostname is generated using Azure's DNS naming convention and the selected region.

A DNS hostname is required for a conventional publicly trusted HTTPS certificate issued for that hostname.

### Inbound port rules

Navigate to the VM's networking settings and configure the required inbound rules.

| Port | Protocol | Purpose                                                           |
| ---- | -------- | ----------------------------------------------------------------- |
| 22   | TCP      | SSH administration                                                |
| 80   | TCP      | HTTP traffic and HTTP-to-HTTPS redirection                        |
| 443  | TCP      | HTTPS traffic                                                     |
| 9000 | TCP      | Direct access to the SonarQube web interface during initial setup |

Port 9000 was used during the initial setup to access the SonarQube web interface. Once Nginx and HTTPS are configured, direct public access to this port should generally be disabled.

**Security considerations:**

- Restrict SSH access to trusted IP addresses wherever possible.
- Restrict port 9000 during initial setup, ideally to your own IP address.
- Expose ports 80 and 443 when public HTTP/HTTPS access is required.
- Do not expose database ports publicly.
- Review Azure Network Security Group rules and host-level firewall rules to ensure they are consistent.

## 3. Connecting to the Azure VM over SSH

### 3.1. Store the private key

Place the downloaded `.pem` file in a secure and convenient location.

- **Linux or macOS:** The user's SSH directory is typically `~/.ssh/`.
- **Windows:** A suitable location may be `C:\Users\<username>\.ssh\`.

The private key should only be accessible to the account that needs to use it.

On Linux or macOS, set restrictive file permissions:

```bash
chmod 400 ~/.ssh/<private-key>.pem
```

The exact permission requirements and supported SSH clients may vary by operating system.

### 3.2. Find the VM's public IP address

In the Azure portal:

1. Open **Virtual Machines**.
2. Select the relevant VM.
3. Locate its networking information.
4. Copy the public IP address associated with the VM.

A public IP address is required for direct SSH access over the public internet.

### 3.3. Find the VM username

Use the username specified during VM creation.

If the username is unknown, inspect the VM's configuration and deployment details in the Azure portal.

The VM's computer name is not necessarily the same as its SSH username.

### 3.4. Connect to the server

Run the following command from a terminal:

```bash
ssh -i <path/to/my/pem> <username>@<target_ip>
```

For example:

```bash
ssh -i ~/.ssh/azure-sonar.pem azureuser@203.0.113.10
```

Replace the example IP address, username, and key path with the actual values for your VM.

On the first connection, SSH may ask you to verify the server's host key. Verify the server identity before accepting it.

Once authenticated, you will have access to the remote VM's terminal.

### 3.5. SSH connection workflow

```mermaid
flowchart TD
    A[Locate private key] --> B[Set key permissions]
    B --> C[Find VM public IP]
    C --> D[Identify SSH username]
    D --> E[Run SSH command]
    E --> F{Authentication successful?}
    F -- Yes --> G[Access remote terminal]
    F -- No --> H[Check key path, username, network rules and SSH configuration]
    H --> E
```

## 4. SonarQube Deployment Architecture

### 4.1. Docker containers

The deployment uses Docker to run two primary services:

SonarQube Community Edition (sonarqube-ce): Hosts the SonarQube application and web interface.
Nginx: Acts as a reverse proxy in front of SonarQube.

The containers communicate over a shared Docker network.

This allows Nginx to forward requests to SonarQube without requiring the application's internal service port to be exposed publicly.

The container startup and configuration scripts are maintained separately and are not covered in detail here.

### 4.2. Nginx reverse proxy

Nginx provides the public-facing entry point to SonarQube.

Its responsibilities include:

- Accepting incoming HTTP and HTTPS connections.
- Forwarding requests to the SonarQube container.
- Handling TLS termination.
- Redirecting HTTP requests to HTTPS, where configured.
- Using the configured SSL/TLS certificates to secure browser connections.

The exact forwarding and redirection rules are defined in the Nginx configuration.

A simplified request flow is shown below.

```mermaid
flowchart TD
    A[Client Browser] --> B{HTTP or HTTPS?}
    B -- HTTP --> C[Nginx Port 80]
    B -- HTTPS --> D[Nginx Port 443]
    C --> E[Redirect to HTTPS, if configured]
    E --> D
    D --> F[TLS Termination]
    F --> G[Docker Network]
    G --> H[SonarQube Container]
    H --> G
    G --> D
    D --> A
```

This is a conceptual representation. The actual routing depends on the configured Nginx server blocks and Docker networking.

### 4.3. SSL/TLS certificate management

Certbot is used to obtain and manage SSL/TLS certificates for the server's hostname.

The certificates are made available to Nginx, which uses them to establish HTTPS connections.

The setup requires the following elements:

- A DNS hostname pointing to the server.
- Appropriate inbound network access for certificate validation and HTTPS traffic.
- A Certbot configuration that obtains the certificate.
- An Nginx configuration that references the certificate and private key.
- A certificate renewal mechanism.

Certificate renewal should be tested to ensure that HTTPS continues to function after the certificate's initial validity period.

### 4.4. External access and security

Once HTTPS is configured, normal web access should use the server's hostname over HTTPS.

For example:

`https://<your-sonarqube-hostname>/`

During initial setup, the service may also be accessible directly through port 9000:

`http://<your-server-ip>:9000/`

Direct access should be treated as a temporary setup mechanism unless there is a specific operational requirement to retain it.

In the final configuration, restrict direct access to port 9000 and allow users to reach SonarQube through Nginx instead.

## 5. GitHub Integration

### 5.1. Create and configure the GitHub App

A GitHub App was configured through the SonarQube web interface to connect SonarQube to GitHub.

The integration requires configuration on both sides:

- Initiate the GitHub App setup through SonarQube.
- Create or configure the application in GitHub.
- Configure the appropriate redirect URLs.
- Supply the required application credentials and identifiers to SonarQube.
- Verify that the integration is working.

The exact configuration fields depend on the SonarQube version and the integration method.

Credentials and secrets must be stored securely and must not be committed to the repository.

### 5.2. Configure the redirect URLs

The GitHub App configuration must use the redirect URL expected by SonarQube.

The URL must match the externally accessible SonarQube hostname and the callback path specified by the integration setup.

For a deployment using HTTPS, the configured URL should use the HTTPS hostname.

A mismatch between the configured URLs can prevent authentication or integration setup from completing successfully.

### 5.3. Configure SonarQube credentials

After creating the GitHub App, configure the required identifiers and credentials in SonarQube.

Depending on the integration, these may include:

- GitHub App ID.
- Client ID.
- Client secret.
- Private key.
- Installation or organization details, where applicable.

Only configure the fields required by the selected integration. The exact requirements should be taken from the documentation for the deployed SonarQube version.

### 5.4. Configure pull request analysis

Once the GitHub integration is established, configure a GitHub Actions workflow to trigger SonarQube analysis when pull requests are created or updated.

SonarQube provides guidance and configuration examples for this process.

At a high level, the workflow performs the following steps:

- A developer creates or updates a pull request.
- GitHub Actions starts the configured workflow.
- The workflow checks out the repository and prepares the analysis environment.
- The workflow runs the SonarQube scanner or the appropriate analysis action.
- The analysis results are submitted to the SonarQube server.
- SonarQube processes the results and reports the analysis status.

```mermaid
sequenceDiagram
    actor Developer
    participant GitHub as GitHub Repository
    participant Actions as GitHub Actions
    participant Sonar as SonarQube Server

    Developer->>GitHub: Create or update pull request
    GitHub->>Actions: Trigger workflow
    Actions->>Actions: Checkout repository
    Actions->>Actions: Prepare scanner and analysis environment
    Actions->>Sonar: Submit analysis results
    Sonar->>Sonar: Process analysis
    Sonar-->>GitHub: Publish pull request status, where configured
```

The exact workflow configuration depends on the repository, programming language, scanner, and SonarQube edition.

### 5.5. GitHub integration documentation

The SonarQube documentation should be used to verify the required GitHub App configuration, supported pull request analysis features, and workflow syntax.

In particular, confirm that the selected SonarQube edition supports the intended pull request analysis functionality.

## 6. Configuration Summary

| Component                   | Purpose                                               |
| --------------------------- | ----------------------------------------------------- |
| Microsoft Azure             | Provides the hosting infrastructure                   |
| Ubuntu VM                   | Hosts Docker and the deployed services                |
| SSH                         | Provides secure administrative access                 |
| Docker                      | Runs SonarQube and Nginx in isolated containers       |
| SonarQube Community Edition | Performs code quality analysis                        |
| Nginx                       | Provides reverse proxy functionality                  |
| Certbot                     | Obtains and renews SSL/TLS certificates               |
| DNS hostname                | Provides a stable address for web access and HTTPS    |
| GitHub App                  | Connects SonarQube to GitHub                          |
| GitHub Actions              | Automates analysis in response to pull request events |

## 7. Security and Operational Considerations

The following points are important when maintaining the deployment:

| Area                      | Consideration                                                                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SSH access                | Use SSH key authentication and restrict inbound access where practical.                                                                                            |
| Network exposure          | Expose only the ports required for the intended service.                                                                                                           |
| SonarQube access          | Avoid leaving port 9000 publicly accessible once the reverse proxy is operational.                                                                                 |
| TLS certificates          | Verify certificate renewal and Nginx certificate configuration.                                                                                                    |
| Secrets management        | Keep private keys, application secrets, and tokens out of source control.                                                                                          |
| GitHub permissions        | Grant the GitHub App and workflow only the permissions they require.                                                                                               |
| VM resources              | Monitor CPU, memory, disk usage, and analysis performance.                                                                                                         |
| Persistence and backups   | Ensure that SonarQube's persistent data and database are appropriately managed. Container recreation alone should not be relied upon to preserve application data. |
| Subscription restrictions | Confirm that the VM image, size, and related resources remain available under the Azure subscription.                                                              |

## 8. Summary

- The deployment consists of an Ubuntu virtual machine hosted on Microsoft Azure, with SonarQube Community Edition and Nginx running as Docker containers.

- Nginx provides the public-facing reverse proxy, while Certbot manages the SSL/TLS certificates used for HTTPS.

- GitHub integration is configured through a GitHub App, and GitHub Actions automates SonarQube analysis when pull requests are created or updated.

- The Azure configuration establishes the underlying infrastructure, SSH provides administrative access, and the Docker-based deployment separates the application from the reverse proxy. The GitHub integration completes the workflow by connecting repository changes to automated code quality analysis.

## 9. Missing Components and Design Limitations

The following components and features are not included in the current design by default.

| Component / Feature                             | Limitation                                                                     | Recommendation                                                                                                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SonarQube database                              | No database is configured on the VM as part of the described design.           | Add and configure a supported database as required by the selected SonarQube version.                                                                                 |
| Pull request decoration and per-branch analysis | Pull request decoration and per-branch analysis are not configured by default. | Consider a compatible SonarQube Community plugin to provide the required functionality in the final design. Verify compatibility with the deployed SonarQube version. |
| Automatic container restart                     | No automatic service is configured to restart containers following a failure.  | Configure Docker restart policies or an appropriate service manager to improve service recovery.                                                                      |
