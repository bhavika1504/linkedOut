# LinkedOut Design Patterns in Use

This document names patterns that can be seen in the current code. Some are deliberate design patterns; others are architectural conventions or domain techniques. The project is a small full-stack application and does not implement a formal service/repository layer or dependency injection framework.

## Patterns present

### Model–View–Controller style separation

Express routes map URLs and middleware to controller functions; controllers perform request handling and coordinate persistence; Mongoose models define stored domain records. For example, `server/routes/jobRoutes.js` maps job endpoints to `server/controllers/jobController.js`, which uses the `Job` model. React pages/components form the UI side of the application. This is an MVC-style separation, with the client and server as separate layers rather than a strict textbook MVC implementation.

### Middleware chain and role-based authorization

Authentication and authorization are Express middleware composed into route pipelines. `protect` resolves an authenticated user, while `authorize(...roles)` gates role-specific routes. This is a chain-of-responsibility style: each middleware can reject the request or pass control onward with `next()`.

### Repository-like persistence boundary (partial)

Controllers branch between Mongoose operations and the in-memory `mockStore` depending on database connectivity and demo-user identity. This creates a persistence abstraction at the controller boundary, but it is not a formal Repository pattern: storage selection and query logic are repeated in controllers rather than encapsulated behind repository objects. That makes it practical for demo behavior, while adding cost when maintaining parallel storage behavior.

### Strategy-like matching rules

`server/utils/matching.js` centralizes reusable profile-completion, eligibility, and job-match calculations. Controllers call these functions instead of embedding the calculations in each endpoint. The scoring behavior acts like a fixed strategy, but there is no pluggable strategy interface or runtime strategy selection today.

### Shared API client / Facade

`client/src/services/api.js` centralizes HTTP requests, JSON parsing, and error conversion for the React UI. Its exported `api` methods hide fetch details from pages, which is a small Facade pattern.

### Schema-based domain models

Mongoose schemas in `server/models/` define persisted records, defaults, constraints, nested structures, and references for users, jobs, applications, Career Twins, assessments, and results. These are the data-model layer; they should not be confused with rich domain entities, since most business operations currently live in controllers/utilities.

### Fallback / Null Object-like demo store

`server/utils/mockStore.js` supplies seeded arrays for demo and unavailable-database paths. It keeps the demo UI usable with a familiar data shape, similar to a fallback or Null Object technique. It is mutable, process-local storage, not a production database or a complete interchangeable persistence adapter.

## Request lifecycle

```text
React page/component
  -> client api facade
  -> Express route
  -> auth/role middleware (where required)
  -> controller
  -> Mongoose model OR mockStore
  -> JSON response
```

## Useful next step if the codebase grows

If adding more external job providers or another durable store, extract the repeated storage/provider decisions behind small interfaces (for example `JobRepository` and `JobSource`). Keep HTTP parsing and authorization in routes/middleware, application workflows in services, and persistence-specific queries in repositories. This is a forward-looking refactoring suggestion, not a claim that those layers already exist.

