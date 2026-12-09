# LinkedOut System Design

## 1. Purpose and scope

LinkedOut is a career platform for students, recruiters, and administrators. Students maintain a Career Twin profile, build an ATS-style resume, search and apply for jobs, and verify skills with timed assessments. Recruiters publish jobs and manage applicants. Administrators review platform activity and manage user roles.

This document describes the architecture implemented in this repository. It is an architecture overview, not a claim that every operational concern (for example, production monitoring or external job feeds) is already implemented.

## 2. System context

```mermaid
flowchart LR
    Browser[User browser]
    Vercel[Vercel static React app]
    Render[Render Express API]
    Mongo[(MongoDB / Mongoose)]
    Mock[In-memory demo store]
    Gemini[Google Gemini API]

    Browser --> Vercel
    Browser -->|HTTPS JSON /api requests + JWT| Render
    Render --> Mongo
    Render -. database unavailable or demo account .-> Mock
    Render -->|resume summary request| Gemini
```

In the current deployment, Vercel hosts the frontend and Render hosts the backend. MongoDB is the durable persistence layer when configured and connected. The backend can instead use seeded in-memory records for demos or when MongoDB is unavailable. Resume summary generation optionally calls Gemini from the backend.

## 3. Technology and repository layout

| Area | Implementation |
|---|---|
| Frontend | React 18, Vite, React Testing Library/Vitest |
| Backend | Node.js ES modules, Express 4 |
| Persistence | MongoDB with Mongoose; in-memory mock store for demo/fallback paths |
| Authentication | JWT bearer tokens; bcryptjs password hashing |
| Resume output | Browser-side PDF generation through `html2pdf.js` |
| Optional AI | Server-side call to Gemini API for resume summary drafting |

```text
client/src/
  App.jsx                 app shell, hash navigation, role-aware page selection
  context/AuthContext.jsx auth hydration, login, demo login, logout
  services/api.js         shared fetch client and API methods
  pages/                  home, jobs, company, student, recruiter, admin, etc.
  components/             reusable UI and interaction components
  utils/                  client helpers such as date/time formatting
server/
  server.js               Express setup, middleware, route mounting, startup
  routes/                 HTTP route definitions and middleware composition
  controllers/            request handling and workflow coordination
  models/                 Mongoose schemas and model definitions
  middleware/             JWT authentication and role authorization
  config/db.js            MongoDB connection lifecycle
  utils/                  matching rules and seeded mock data
  seeds/                  database seeding command
```

## 4. Frontend architecture

### Application shell and navigation

`client/src/main.jsx` mounts the React application under `React.StrictMode`. `App.jsx` wraps the shell in `AuthProvider`, renders the navigation/footer/toast/dialog, and selects the page component. Navigation is represented by the URL hash (for example `#jobs` or `#student-dashboard`) rather than a path-based router. The shell listens for hash changes, so browser back/forward and refresh keep the selected page.

The app shell applies role checks for student, recruiter, and admin pages. These checks guide the UI and navigation; they are not the security boundary. The API independently authenticates and authorizes protected operations.

### Authentication state

`AuthContext` stores the user's JWT and basic user data in browser `localStorage`. On application startup, if a token exists, it calls `GET /api/auth/me` to hydrate the current user. Login, registration, and demo login save the returned token and user. Logout removes them. The API helper attaches the bearer token to requests when present.

### Page and component responsibilities

- Student pages include dashboard, Career Twin profile, and resume builder.
- Job and company pages use API data and let users navigate from company records into filtered job search.
- Assessment pages run timed quizzes, show results, and expose the leaderboard.
- Recruiter pages create/edit job postings and review applicant pipelines.
- Admin pages show platform-level summaries and role management.
- Reusable components handle navigation, modals, toasts, confirmations, and quiz/application interactions.

### API client

`client/src/services/api.js` centralizes `fetch`, JSON decoding, auth headers, and conversion of unsuccessful responses into errors. It reads `VITE_API_URL` at build time. If provided, `/api` is appended unless the value already ends with `/api`; otherwise the client uses the relative `/api` path. The relative path is convenient locally through Vite's dev proxy. In production, Vercel must build with the Render API origin in `VITE_API_URL`.

## 5. Backend architecture

### HTTP pipeline

The Express application in `server/server.js` installs CORS and JSON parsing, exposes `GET /api/health`, mounts route modules, and adds not-found and error handlers. Startup attempts a MongoDB connection before listening on `PORT` (default `5000`). When `client/dist` exists beside the server deployment, Express can also serve that build; the current Vercel/Render deployment keeps frontend hosting separate.

Typical request flow:

```text
React page -> client API facade -> Express route
  -> authentication / role middleware (if protected)
  -> controller workflow
  -> matching utility + Mongoose model or mock store
  -> JSON response -> page state update
```

### Route areas

| Base path | Main responsibility |
|---|---|
| `/api/auth` | Register/login, demo login, password recovery, current-user lookup |
| `/api/career-twin` | Read/update own profile and authorized profile lookup |
| `/api/jobs` | Search/filter jobs, categories and companies; recruiter job CRUD/status |
| `/api/applications` | Apply, list applications/applicants, update status, withdraw/restore |
| `/api/assessments` | Assessment discovery, quiz retrieval/submission, attempt history, leaderboard |
| `/api/admin` | Admin overview and user-role changes |
| `/api/ai` | Optional resume summary generation |

Routes declare the HTTP method/path and compose middleware; controllers implement the request-specific workflow. The backend does not currently use a separate service or repository directory. Some reusable workflow logic is exported from controllers (for example Career Twin lookup) and shared utilities live under `server/utils`.

### Authentication and authorization

Passwords are hashed with bcryptjs and successful authentication produces a JWT. `protect` reads the bearer token, verifies it, resolves the user, and attaches that user to the request. `authorize(...roles)` checks role access. `optionalProtect` loads a user when a valid token is present while allowing public access to endpoints such as job search or leaderboard.

The route layer uses these checks to restrict student application actions, recruiter job/applicant operations, and administrator functions. Frontend page guards are convenience only; API middleware is authoritative.

## 6. Data model

Mongoose schemas are defined under `server/models`. Their primary associations are:

```mermaid
erDiagram
    USER ||--o| CAREER_TWIN : owns
    USER ||--o{ APPLICATION : submits
    JOB ||--o{ APPLICATION : receives
    ASSESSMENT ||--o{ ASSESSMENT_RESULT : produces
    USER ||--o{ ASSESSMENT_RESULT : earns
```

- **User** stores identity, password hash, role, and account/recovery fields.
- **CareerTwin** stores a user's personal summary, education, skills, projects, experience, certifications, job preferences, resume settings, and profile completion.
- **Job** stores recruiter-published job information, company, location, employment type, compensation, required/preferred skills, eligibility rules, activity state, and applicant count.
- **Application** links a student and job; it stores status, match score, notes, interview information, attached resume snapshot, and status timeline. A unique user/job index prevents duplicate applications.
- **Assessment** stores a skill tag and quiz metadata/questions, including answer keys that are withheld from the quiz response.
- **AssessmentResult** stores a user's answers, score, pass state, duration, earned points, and skill tag.

The model schemas and controller logic are the source of truth for exact fields and validation rules.

## 7. Core workflows and domain behavior

### Career Twin and verified skills

The Career Twin is the central student profile used by resume generation and job matching. Profile completion is calculated from key profile sections. Assessment results are synchronized into the profile: the best passing percentage for each skill marks a corresponding skill as verified and adds a verified skill when it is missing from the profile.

### Job discovery and matching

`server/utils/matching.js` normalizes skill names, incorporates technologies listed in projects as unverified skills, calculates a match breakdown, and checks eligibility criteria such as CGPA, branch aliases, and graduation year. Job list responses can include match score/breakdown, eligibility results, and whether the current student has already applied. These are computed by backend logic rather than trusted from browser input.

### Applications and recruiter pipeline

Applying creates an application with an initial timeline entry and a snapshot of the resume/profile details used at submission time. Recruiters can move applications through allowed statuses and schedule interviews. Students can withdraw an application and restore it through the UI's Undo interaction when supported by the backend workflow.

### Skill assessments and leaderboard

The API serves quiz questions without exposing correct answer indices. On submission, the backend grades the answer set, evaluates the passing threshold, records the result, and synchronizes passed skills with the Career Twin. Aggregate results power the leaderboard.

### AI resume summary

`POST /api/ai/resume-summary` requires a student token and a configured server-side `GEMINI_API_KEY`. The backend builds facts from the Career Twin, asks Gemini for a short summary constrained to those facts, and returns the text. If no key is configured, the endpoint responds that the service is unavailable. The secret is not sent to Vercel/browser code.

## 8. Persistence and demo behavior

The preferred persistence path is MongoDB through Mongoose. `isDbConnected()` selects database-backed behavior in controllers. The mock store supplies seeded demo users, profiles, jobs, applications, and assessments. Demo identities use IDs prefixed with `user_demo_` and intentionally use shared mock records even if MongoDB is available.

The mock store is an in-memory JavaScript module. It is suitable for demos and tests, but mutations disappear when the Node process restarts or redeploys, and separate Render instances would not share state. It must not be treated as durable user storage. If MongoDB connection fails, the server logs a warning and continues with fallback behavior; `/api/health` reports `mock-store-fallback` so this can be detected.

## 9. Deployment topology and configuration

The deployed topology is:

```text
Browser -> Vercel (Vite static build) -> Render (Express API) -> MongoDB
                                                   └---------> Gemini (optional)
```

- Vercel's project root is `client`; the build output is `dist`.
- Vercel sets `VITE_API_URL` to the Render API origin and rebuilds when it changes.
- Render's service root is `server`; it installs dependencies and runs `npm start`.
- Render environment holds `MONGODB_URI`, `JWT_SECRET`, and optional Gemini settings.
- The API health endpoint is `/api/health`.
- The current server calls `cors()` without an origin allowlist. For production, restrict origins to the deployed Vercel domains.

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for platform settings and deployment steps.

## 10. Design characteristics and current limits

The code follows a layered organization: UI pages/components, a shared API client, Express routes and middleware, controllers, domain utilities, and Mongoose schemas. It uses MVC-style separation, middleware composition, centralized API access, and reusable matching functions.

Persistence branching currently lives in controllers rather than behind a formal repository interface. This makes demo mode straightforward but means database and mock-store behavior must be kept consistent across multiple workflows. Job search currently reads application-owned jobs/mock jobs; paid external job/company APIs are not integrated yet. The current deployment should use MongoDB for durability and restrict CORS before being treated as a production service.

## 11. Local development

Start the backend and frontend separately:

```bash
cd server
npm ci
npm run dev
```

```bash
cd client
npm ci
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`. See [README.md](./README.md) for environment variables and demo access.
