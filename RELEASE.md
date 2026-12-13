# Software Release Process

## 1. Purpose

This document defines the standard procedure for creating, validating, and deploying a software release for the application.

The process covers:
- Creating a release candidate from the latest `main` branch.
- Tagging the release using the agreed versioning convention.
- Generating and verifying tagged container images in GitHub Container Registry (GHCR).
- Deploying the tagged release to either the Test or Live Azure environment.

## 2. Release Versioning

Releases must follow the versioning convention:

`vMAJOR.MINOR`

For example:
- `v1.0`
- `v1.1`
- `v2.0`

Each release tag identifies a specific version of the application and is used to generate and deploy the corresponding container images.

## 3. Create a Release

### 3.1 Prepare the Release Candidate

1. Navigate to the GitHub repository.
2. Ensure the target branch is `main`.
3. Confirm that `main` contains the latest changes intended for release.
4. Ensure the branch is in a suitable state for release.

### 3.2 Create and Push the Release Tag

From the repository, create a Git tag using the required release version.

```bash
git tag vMAJOR.MINOR
git push origin vMAJOR.MINOR
```

Replace `MAJOR.MINOR` with the intended release version.

### 3.3 Create the GitHub Release

1. Navigate to the repository on GitHub.
2. Open the **Releases** section.
3. Select the newly created tag.
4. Create a new release using the selected tag.
5. Complete any required release information and publish the release.

## 4. Build and Validate Release Packages

Once the release tag has been pushed and the GitHub release created, GitHub Actions will execute the release pipeline.

### 4.1 Verify the Release Pipeline

1. Navigate to the repository's **Actions** tab.
2. Locate the workflow corresponding to `release MAJOR.MINOR`.
3. Confirm that the workflow completes successfully.

This pipeline builds and publishes the tagged container images to GitHub Container Registry (GHCR).

### 4.2 Verify Published Container Images

1. Navigate to the repository's **Packages** section on GitHub.
2. Locate the following packages:
   - `thatsawrap-backend`
   - `thatsawrap-nginxfrontend`
3. Verify that both packages contain the newly created release tag.
4. Confirm that the published versions match the intended release version.

**Release validation requirement:** Do not proceed with deployment until both container packages have been successfully published and verified.

## 5. Deploy the Release

Once the release packages have been verified, the release can be deployed to the required Azure environment.

### 5.1 Select the Deployment Environment

1. Navigate to the repository's **Actions** tab.
2. Select the appropriate deployment workflow:
   - **Deploy to Test** – to deploy to the Test environment.
   - **Deploy to Live** – to deploy to the Live environment.

### 5.2 Run the Deployment Workflow

1. Select **Run workflow**.
2. Enter the release version in the version input field.
   - For example: `v1.0`
3. Confirm that the correct target environment has been selected.
4. Start the workflow.
5. Monitor the workflow execution until completion.

### 5.3 Verify Deployment

1. Confirm that the deployment workflow completes successfully.
2. Verify that the selected Azure environment has been updated.
3. Confirm that the Azure Container App is running the newly deployed tagged container images.

**Deployment requirement:** A successful GitHub Actions workflow is required before considering the deployment complete.

## 6. Release Completion Checklist

The following checklist should be completed for every release.

### Release Creation
- [ ] Latest intended changes are present on `main`.
- [ ] Release tag created using the `vMAJOR.MINOR` convention.
- [ ] Release tag successfully pushed to GitHub.
- [ ] GitHub release created.

### Build and Package Validation
- [ ] Release GitHub Actions pipeline completed successfully.
- [ ] `thatsawrap-backend` package published to GHCR.
- [ ] `thatsawrap-nginxfrontend` package published to GHCR.
- [ ] Both packages contain the correct release tag.

### Deployment
- [ ] Correct deployment workflow selected (Test or Live).
- [ ] Correct release version entered.
- [ ] Deployment workflow completed successfully.
- [ ] Azure Container App updated to the intended release version.
- [ ] Deployment verified in the target environment.

## 7. Important Considerations

- Always ensure that the release is based on the intended state of the `main` branch.
- Use the same release version consistently throughout the tagging, packaging, and deployment processes.
- Do not deploy a release until both backend and frontend container packages have been successfully published.
- Deployments to Test and Live are separate operations and must be initiated independently.
- Always verify the deployment workflow and resulting Azure deployment before considering a release complete.