## Actions

Very high level overview of a basic workflow. Used for understanding how github actions works.

### Setup

*To setup workflows, we create a workflows folder, and define yml within this hierarchy*
```bash
mkdir -p .github/workflows
touch .github/workflows/actions-example.yml
```

### Example

```yml
name: GitHub Actions Demo
run-name: ${{ github.actor }} is testing out GitHub Actions
on: [push]
jobs:
  Explore-GitHub-Actions:
    runs-on: ubuntu-latest
    steps:
      - run: echo "The job was automatically triggered by a ${{ github.event_name }} event."
      - run: echo "This job is now running on a ${{ runner.os }} server hosted by GitHub!"
      - run: echo "The name of your branch is ${{ github.ref }} and your repository is ${{ github.repository }}."
      - name: Check out repository code
        uses: actions/checkout@v6
      - run: echo "The ${{ github.repository }} repository has been cloned to the runner."
      - run: echo "The workflow is now ready to test your code on the runner."
      - name: List files in the repository
        run: |
          ls ${{ github.workspace }}
      - run: echo "This job's status is ${{ job.status }}."
```

### Syntax

name
- Name for the workflow. Can be seen in the actions sidebar on web

---

run-name
- Description for workflow when viewing workflow runs. 

---

on
When the job should occur.
- pull_request
    - PR is opened/updated/reopened
    - can be targeted against a branch. 
- push
    - Commit is pushed to a branch
- schedule
    - Schedule this to run at a set time
- release
    - CD trigger? 
    - Github release is created, published, or edited (similar to pull request)
    - So: 
        - candidate release, create tag
        - Associate tag with release
        - release trigger runs, CD executes
- workflow_call
    - Executes when another workflow calls this

---
jobs

What Jobs act under the workflow. A workflow contains one or more jobs, and jobs may depend on each other

---
runs-on

Runner environment. E.g. ubuntu, ubuntu-slim.

---
steps

**Steps to perform within a job. Essentially commands to run in-container.**
- run
    - command to run
- name
    - Display name for a set of actions within a job
- uses
    - A reusable action (e.g. actions/checkout@v6 checks out a branch)