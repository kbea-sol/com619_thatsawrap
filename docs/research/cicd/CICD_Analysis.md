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
| ------------------ | -------------------- |
| Linting            | SonarQube/EsLint     |
| Formatting         | Prettier             |

### <u>SonarQube Community</u>

#### Capablities

- Quality profiles
- SSO
- DevOps capabilities
- User Auth
- Webhooks
- Client-side extension for pre-verification

#### Pros

- Covers most required linting/static analyis capabilities. Some gaps, but good coverage.
- Multi-language. Can be used for whole project

#### Cons

- Requires a server-side host to perform work.
- Somewhat complex setup process
- Branch analysis & PR analysis not _natively_ supported (plugin & hack available)

#### Setup

- [Setup found here](https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/ci-integration/overview)
- Note: Environment dependent. I have tested this within Microsoft Azure and had to do some awkward steps to get it to work. If this option is chosen I will document this properly, but general flow is below.
- Note2: SonarQube CE does not natively support per-branch tracking or PR comment decoration. There is a [community plugin](https://github.com/mc1arke/sonarqube-community-branch-plugin) which facilitates this, but this will require stapling the version to the most recently supported (26.5). Alternatively, there is a hack around this which involves making a project per-branch.

```mermaid
flowchart TD
    A[GitHub] -->|GitHub Actions| B[SonarQube]
    B -->|HTTPS| C[Azure VM]
    C --> D[Nginx reverse proxy]
    D -->|Docker network: proxy| E[SonarQube container :9000]

```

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

```bash
npm init -y
npm install --save-dev eslint
npm init @eslint/config@latest
```

**setup npm installation**

```json
{
  "devDependencies": {
    "@eslint/css": "^2.0.0",
    "@eslint/js": "^10.0.1",
    "@eslint/json": "^2.1.0",
    "@eslint/markdown": "^8.0.3",
    "eslint": "^10.12.0",
    "globals": "^17.13.0",
    "jest": "^30.5.2",
    "prettier": "^3.9.9"
  },
  "scripts": {
    "test": "jest",
    "lint": "eslint ."
  }
}
```

**package.json example**

```js
import js from '@eslint/js';
import globals from 'globals';
import json from '@eslint/json';
import markdown from '@eslint/markdown';
import css from '@eslint/css';
import { defineConfig } from 'eslint/config';

export default defineConfig([
  {
    ignores: ['node_modules/', 'package-lock.json', 'dist/'],
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  { files: ['**/*.json'], plugins: { json }, language: 'json/json', extends: ['json/recommended'] },
  {
    files: ['**/*.md'],
    plugins: { markdown },
    language: 'markdown/gfm',
    extends: ['markdown/recommended'],
  },
  { files: ['**/*.css'], plugins: { css }, language: 'css/css', extends: ['css/recommended'] },
]);
```

**EsLint Example (I gave up here, so this is not fully configured)**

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
          commit-message: 'Apply Prettier format'
```

**Example setup from online. I believe this is also available via npm**

#### Recommendation

I played with setting up EsLint and it requires some npm knowledge to get going.
Not necessarily difficult but the options it gives you are to setup for
Js/Css/Json/Ts essentially. Seeing as we're likely using a python backend (maybe Java, the details don't actually matter here) we'd need a separate tool for python.

As it runs as a package it needs to understand dependencies, which can make included files become quite a dense web (imo). I think this sucks so I want to avoid this

Sonarqube bypasses this issue, and it lets you manage the project at a top level without having much knowledge of how dependencies interact with each other.
It also has its downsides, those being that it needs to be hosted and that it can be quite complex to setup in a pipeline.

That said.. I'd prefer to use this as I have existing knowledge of how it works, which I can't say about EsLint (and the surrounding family of technologies)

- I would recommend to use SonarQube. It provides good coverage of both linting and static analysis, without the headaches of having to manage a linting tool for each language we choose to use.
- Optionally, if we don't feel that SonarQube is enough, we could introduce additional tools per-language to either run in the client standalone or be verified by the pipeline as well. If we chose to do so the key areas to target would be python, css, html from my understanding. Needs clarifying.
- As a separate note, I think a dedicated formatter is probably worth adding regardless of the linting technology used. I've not looked into options here, but am happy to just say prettier for now.

---

### Testing

| Assessment section      | Potential tool/stage |
| ----------------------- | -------------------- |
| Unit testing - Frontend | Vitest/Jest?         |
| Unit testing - Backend  | Pytest               |
| Integration testing     | **TBD**              |
| End-to-end testing      | **TBD**              |
| Code Coverage           | **TBD**              |

#### Recommendations

We don't really know which tools we're going to use for each component that needs to be tested yet.
What we do know is how these tests can be executed.

We'll provide a hook to execute them from the CI environment, if all tests pass then the pipeline proceeds. Else, it's a fail.

---

### Static Analysis

| Assessment section     | Potential tool/stage |
| ---------------------- | -------------------- |
| Static Analysis        | SonarQube/Other?     |
| Scheduled Package Scan | Github Actions       |

#### Scheduled Package Scan

Daily cron job which takes a list of dependencies and validates that nothing we're using is outdated. We decouple this from a PR because forcing an update could break other components and muddy the responsibilities of a PR.

---

### Release Toolchain

This is a general location to consider different options for handling a release. As I have assumed GitHub actions for many of these sections, a lot of the previous sections favour keeping to this ecosystem. However, it's worth detailing potential alternatives and why I've not chosen to lean into them.

| Assessment section | Potential tool/stage   |
| ------------------ | ---------------------- |
| Release Tools      | Github Actions/Jenkins |

### GitHub Actions

GitHub's built-in release pipeline jobs can fulfill many of the benefits that come from a specialised tool that handles releases. For example, you can have a workflow which executes upon selecting a release candidate via the 'on release' trigger, which will run a pipeline against the selected tag which can be catered towards your desired workflow.

This replaces a lot of the functionalities that can be given by a release-specific framework such as Jenkins without having to learn any more additional tools than what would already be required.

#### Pros

- Uses tooling we will already have to become familiar with
- Built-in to the platform, so does not require additional indirection that would come from a dedicated server outside of the GitHub ecosystem
- Highly configurable
- Relatively simple API, largely yml
- Used widely, good support

#### Cons

- Limited in the set of preconfigured options, much of it will be 'build it yourself'
- Relatively simple API, largely yml (also a downside, as configuration is largely text-based)

### Jenkins

Jenkins is a dedicated server which is designed to handle much of the standard release ecosystem, including the handling of tests before a release (for example). It has a wide variety of plugins in its ecosystem which can be used to extend the capabilities of the server.

#### Pros

- Large existing ecosystem
- Comes with a dashboard
- Used widely, good support

#### Cons

- Overhead of having to run a server
- Unfamiliar API
- Much of it's functionality is fulfilled by planned pipeline capabliities that can be reused

### Recommendation

I recommend using GitHub Actions as the CI/CD platform (Release Toolchain).

This allows us to build on the capabilities already required for the CI pipeline rather than introducing a separate CI/CD system. The same workflows and configuration can be used to perform testing, build release artifacts and execute deployment processes.

Using GitHub Actions also keeps the CI/CD process within the existing GitHub ecosystem. GitHub already provides interfaces for viewing workflow runs, pull requests, releases and artifacts, providing much of the visibility we would otherwise require a separate CI/CD dashboard to provide.

Jenkins could provide additional functionality and flexibility, but I do not believe this provides sufficient benefit for the project to justify the additional infrastructure and complexity.

---

### Additional Release Checks

Are there any other checks we need to do specifically for release?
E.g.

- a mandatory security check before we can deploy
- artifact validation: does the built package work as expected?

---

### Release Build Creation

We don't know exactly what is going to be created for an actual release.
This may differ from a standard build, so I'm making this a separate section, to be filled once we have an understanding of the architecture.

---

### Release Build Artifact Storage

Where do we put the release when it's built? Github? Artifactory? Other?
This needs to be easily accessible from the hosting service, and have protections to avoid modification from unauthorised users once release is finalised. (i.e. r/o protection)

**NEXT TODO**

---

### Deployment

How do we deploy to a live environment? Does this need staging in a test environment first? Are all tests automatic and already done before this?

Conceptually the idea would be:

- Release process places package(s) in shared environment
- Hosting service is able to grab these from the agreed source
- Packages are loaded into test environment, validated to work correctly either through automated tests or manual work
- Packages are installed in live environment
