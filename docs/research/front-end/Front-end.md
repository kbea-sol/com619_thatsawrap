# Front-end

Regarding potential technologies for the frontend of the application, there are several candidates.

## Javascript Frameworks

The front-end will need to be highly interactive, therefore it is appropriate to use a Javascript framework.

### React Front-end

React is a component-based frontend library

#### Pros

- Biggest community, so it has the most documentation
- Supports a vast range of testing tools

#### Cons

- Uses client-side rendering by default, so slower first load on page.
- It is a library, not a framework so extra addons must be selected.

### Next.js Front-end (also includes back-end)

Next.js is a framework based on React.js which can act as both the frontend and the backend.

#### Pros

- Built-in routing
- No need for separate backend
- React under the hood
- Uses server side rendering, so first load is faster

#### Cons

- Front-end and back-end are tightly coupled
- If running in a container, it requires a Node.js runtime

### My Recommendation: React

I recommend React, which will communicate with a separate backend service via a REST API. This is due to the large community support, alongside enabling a separate backend and frontend.

### React: Continued

#### Build Tool

When developing a React frontend, a build tool will need to be used.
Vite will be used, as it is fast and simple to use.

#### Testing Frameworks

##### Unit Tests

Vitest will be used as it requires no extra configuration when using Vite as the build tool.

##### E2E Test

Playwright will be used.

## CSS Framework

Tailwind CSS will be used.
