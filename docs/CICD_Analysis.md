## To Do

- General GithHub Actions setup
    - How to setup a workflow for PRs and Release.
    - Do we tag releases? Put them in GitHub automatically?
    - **TBD**
    - Self-hosted runners? It **IS** a viable option...(likely not sensible as we have ~30+hrs p/ month)
        - The reason we would do this is to bypass github's restriction on custom images when not using enterprise. Otherwise, we have to setup our environment from scratch each time.
        - The available images can be found [here](https://github.com/actions/runner-images#available-images)
            - The best option from these will undoubtedly be ubuntu-slim in most instances.
    - Secrets? When we get to deployment we will need to push to other services. We need to setup CI/CD variables correctly to avoid storing these in accessible locations.

- Package Management
    - A bit ambiguous. This is a project level concern, in the sense that we need to ensure we are explicit in which version of dependency to use. The other concern is that the pipeline could become misaligned with local builds.
    - This leaves us two responsibilities:
        - How do we lock dependencies within the project?
        - How do we reproduce this in the pipeline?

## Pipeline (PRs) (CI)
- Linting
- Testing (how we run the tests. front-end/back-end not established, so we don't know the specific component-level tools we will use yet.)
    - Unit testing
    - Integration testing
    - End-to-end testing
    - Code Coverage
- Build step (does the build compile?)
- Static Analysis? (security & package vulnerability?) (scheduled pipeline?)

## Release (CD)
- Full CI passes (mandatory run)
- Any additional checks which should be done before release? (**TBD**)
- Creation of release build as artifact
- Push artifact to location (GitHub)
- Create release? (How do we deploy)


## Analysis

### Linting

| Assessment section | Potential tool/stage |
|---|---|
| Linting | SonarQube/EsLint/Prettier |


### <u>SonarQube Community</u>

#### Capablities
- Branch analysis
- Pull Request analysis
- Quality profiles
- SSO
- DevOps capabilities
- User Auth
- Webhooks
- Client-side extension for pre-verification

#### Pros
- Covers all required linting capabilities nicely
- Multi-language. Can be used for whole project

#### Cons
- Requires a server-side host to perform work.
- Somewhat complex setup process

#### Setup
- [Setup found here](https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/ci-integration/overview) 

### <u>EsLint</u>

#### Capablities
- Javascript/Typescript linting
- Configurable rules and rulesets
- Extensible
- Local and CI capable

#### Pros
- Simple integration
- Fast
- No server-side infrastructure required

#### Cons
- Javascript/Typescript only. Requires other tools to provide full coverage.
- No dashboard

#### Setup

Some example code below for setup. Not sure how valid this is, I ripped it from a blog.

``` bash
npm init -y
npm install eslint -DE
```
**container**

``` yml
# .eslintrc.yml

env:
es2021: true
browser: true

extends:
    - eslint:recommended

parserOptions:
ecmaVersion: 2021
sourceType: module
```
**github yml**

``` json
{
    "scripts": {
        "lint:js": "eslint src/**/*.js",
        "lint": "npm run lint:js"
    }
}
```
**package.json**

``` yml
# .github/workflows/lint.yml

name: Lint # name of the action (displayed in the github interface)

on: # event list
  pull_request: # on a pull request to each of these branches
    branches:
      - development
      - staging
      - production

env: # environment variables (available in any part of the action)
  NODE_VERSION: 14

jobs: # list of things to do
  linting:
    name: Linting # job name (unique id)
    runs-on: ubuntu-latest # on which machine to run
    steps: # list of steps
      - name: Install NodeJS
        uses: actions/setup-node@v2
        with:
          node-version: ${{ env.NODE_VERSION }}

      - name: Code Checkout
        uses: actions/checkout@v2

      - name: Install Dependencies
        run: npm ci

      - name: Code Linting
        run: npm run lint
```
**workflow**

### <u>Prettier</u>

#### Capablities
- Code format helper. Not a full linter. Enforces a style. See [here](https://prettier.io/docs/comparison)
- Multi-language. Handles:
    - HTML
    - JSON
    - YAML
    - TypeScript
    - CSS
    - JavaScript
    - Etc.
- Configurable
- CI capable

#### Pros
- Easy setup
- Can be run as part of CI or locally

#### Cons
- Must be used in combination with other tools if chosen

#### Setup
```yml
name: autofix.ci
on:
  pull_request:
  push:
permissions: {}
jobs:
  prettier:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: |
          yarn
          yarn prettier . --write
      - uses: autofix-ci/action@v1
        with:
          commit-message: "Apply Prettier format"
```

---

### Testing

| Assessment section | Potential tool/stage |
|---|---|
| Unit testing | **TBD** |
| Integration testing | **TBD** |
| End-to-end testing | **TBD** |
| Code Coverage | **TBD** |

---

### Static Analysis

| Assessment section | Potential tool/stage |
|---|---|
| Scheduled Package Scan | Github Actions |

#### Scheduled Package Scan

Daily cron job which takes a list of dependencies and validates that nothing we're using is outdated. We decouple this from a PR because forcing an update could break other components and muddy the responsibilities of a PR.

---

### Additional Release Checks

Are there any other checks we need to do specifically for release?
E.g. a mandatory security check before we can deploy...

---

### Release Build Creation

We don't know exactly what is going to be created for an actual release. 
This may differ from a standard build, so I'm making this a separate section, to be filled once we have an understanding of the architecture.

---

### Release Build Artifact Storage

Where do we put the release when it's built? Github? Artifactory? Other?
This needs to be easily accessible from the hosting service, and have protections to avoid modification from unauthorised users once release is finalised. (i.e. r/o protection)

---

### Deployment

How do we deploy to a live environment? Does this need staging in a test environment first? Are all tests automatic and already done before this? 

Conceptually the idea would be:
- Release process places package(s) in shared environment
- Hosting service is able to grab these from the agreed source
- Packages are loaded into test environment, validated to work correctly either through automated tests or manual work
- Packages are installed in live environment

