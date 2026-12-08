# LinkedOut — Automated Testing & Branch Coverage Summary

> **Tech Stack:** React 18 (Vite) · Node.js 24 · Express 4 · MongoDB / Mongoose (+ Mock Store Fallback)  
> **Coverage Engine:** V8 Coverage (`c8` for Backend · `@vitest/coverage-v8` for Frontend)

---

## 1. Recommended Testing Stack & Rationale

| Layer | Tools Used | Why It Fits LinkedOut |
|---|---|---|
| **Backend Unit & API Integration** | **Node.js Built-in Test Runner (`node:test`)** + **`node:assert/strict`** + **Supertest** + **`c8`** | Native ESM support with zero native binary conflicts on Windows; Supertest exercises Express routes, JWT middleware, validation, and status codes in-memory while `c8` reports Statement, **Branch**, Function, and Line coverage + HTML reports. |
| **Frontend Unit & Component** | **Vitest** + **React Testing Library** + **`@testing-library/jest-dom`** + **`jsdom`** + **`@vitest/coverage-v8`** | Native integration with Vite (`vite.config.js`), fast DOM simulation for React 18 components, and built-in V8 coverage reporting. |

---

## 2. Backend Test Results & Coverage (`server/`)

**Command:** `cd server && npm run test:coverage`  
**Result:** **5 suites, 16 tests passed (0 failed)** in `1796ms`

### Suite Breakdown
1. `server/tests/matching.test.js` (8 tests) — `calculateProfileCompletion`, `calculateMatchBreakdown`, `calculateMatchScore`, and `checkEligibility` (CGPA + `%` conversion, branch alias matching, graduation batches, wildcards).
2. `server/tests/auth.test.js` (4 tests) — `/api/health`, 404 handler, registration validation & duplicate rejection, login credential checks, `forgot-password` -> `reset-password` recovery flow, `/api/auth/me` JWT protection, and `/api/auth/demo`.
3. `server/tests/careerTwin.test.js` (1 test) — `GET/PUT /api/career-twin/me`, `resumeSettings` persistence, role-based access control on `GET /api/career-twin/:userId`.
4. `server/tests/jobsAndApplications.test.js` (1 test) — Job search/filters, categories, companies, recruiter CRUD + `toggle` active/withdrawn, duplicate apply prevention, `resumeSnapshot` attachment, `withdraw` + `restore` (Undo), and `interviewDate` / lifecycle stage validation.
5. `server/tests/assessmentsAndAdmin.test.js` (2 tests) — Assessment filters, hidden answer keys during quiz, pass/fail grading + speed bonus, Career Twin verified skill score sync, personal history, Global Leaderboard, and Admin overview + role updates (`403` for non-admin).

### Observed Backend Coverage (`c8` V8 Report)

| Scope / File | % Stmts | % Branch | % Funcs | % Lines | Notes |
|---|---|---|---|---|---|
| **All Server Files** | **79.62%** | **60.10%** | **94.82%** | **79.62%** | Runs against in-memory `mockStore` fallback |
| `server/routes/*` (all 7 route files) | 100.00% | 100.00% | 100.00% | 100.00% | Full route wiring covered |
| `server/utils/matching.js` | 98.95% | 84.76% | 100.00% | 98.95% | Core matching & eligibility branches |
| `server/utils/mockStore.js` | 100.00% | 100.00% | 100.00% | 100.00% | Seed data integrity |
| `server/middleware/authMiddleware.js` | 83.58% | 76.92% | 100.00% | 83.58% | `protect`, `optionalProtect`, `authorize` |
| `server/controllers/assessmentController.js` | 76.59% | 51.16% | 100.00% | 76.59% | Quiz grading, sync, leaderboard |
| `server/controllers/authController.js` | 72.34% | 65.51% | 100.00% | 72.34% | Auth, recovery, demo login |
| `server/controllers/jobController.js` | 71.54% | 48.27% | 93.75% | 71.54% | Search, categories, companies, CRUD |
| `server/controllers/adminController.js` | 68.54% | 58.33% | 100.00% | 68.54% | Admin stats & role updates |
| `server/controllers/careerTwinController.js` | 61.96% | 57.50% | 83.33% | 61.96% | Profile CRUD & skill sync |
| `server/controllers/applicationController.js` | 55.75% | 46.06% | 100.00% | 55.75% | Apply, status, withdraw, restore |
| `server/server.js` | 85.18% | 50.00% | 0.00% | 85.18% | `startServer` skipped when `NODE_ENV=test` |

> **Why some backend branches are uncovered (~40%):** Every controller includes dual persistence paths (`if (isDbConnected()) { ... } else { mockStore }`). In automated test mode (`NODE_ENV=test`), MongoDB is not connected, so the Mongoose branch paths are intentionally bypassed while all `mockStore` execution paths and business validations are verified.

---

## 3. Frontend Test Results & Coverage (`client/`)

**Command:** `cd client && npm run test:coverage`  
**Result:** **3 test files, 8 tests passed (0 failed)** in `3.66s`

### Suite Breakdown
1. `client/src/tests/dateTime.test.js` (2 tests) — `formatConsistentDate`, `formatConsistentDateTime`, `toLocalDateTimeInput`, `localInputToISOString` (empty/invalid branches + timezone round-trip parity).
2. `client/src/tests/components.test.jsx` (4 tests) — `ConfirmDialog`, `Toast` (with `Undo` action button), transparent capsule `Navbar` + hover dropdown items, and `ResumeBuilderPage` preserving `linkedIn`, `portfolio`, project `technologies`/`highlights`, education `activities`, and verified skill scores across **Modern**, **Professional**, and **Creative** templates.
3. `client/src/tests/authAndModal.test.jsx` (2 tests) — `AuthPage` **Forgot password?** -> 6-digit recovery code -> password reset flow, and `JobDetailModal` resume attachment preview + confirmation step before submission.

### Observed Frontend Coverage (`@vitest/coverage-v8`)

| Module / File | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| `src/utils/dateTime.js` | 97.61% | 90.00% | 100.00% | 96.87% |
| `src/components/ConfirmDialog.jsx` | 100.00% | 77.77% | 100.00% | 100.00% |
| `src/components/JobDetailModal.jsx` | 85.71% | 67.07% | 68.42% | 86.84% |
| `src/components/Toast.jsx` | 83.33% | 63.63% | 100.00% | 100.00% |
| `src/pages/ResumeBuilderPage.jsx` | 63.93% | 63.00% | 65.51% | 66.10% |
| `src/pages/AuthPage.jsx` | 48.38% | 53.70% | 44.44% | 47.72% |
| `src/components/Navbar.jsx` | 16.00% | 31.94% | 7.31% | 17.02% |
| **All Frontend `src/` Files** | **15.43%** | **19.50%** | **12.21%** | **14.98%** |

> **Note:** Overall frontend percentage reflects the entire `src/` directory, including page components (`CareerTwinPage`, `JobsPage`, `StudentDashboardPage`, `RecruiterDashboardPage`, `AdminDashboardPage`, `AssessmentsPage`, `LeaderboardPage`) that are currently verified via the backend API integration tests and Vite production build (`npm run build`) rather than isolated jsdom component tests.

---

## 4. How to Run Tests & View HTML Branch Coverage Reports

### Backend (`server/`)
```powershell
cd d:\linkedOut\server
npm test               # Run all 16 tests
npm run test:coverage  # Run tests + generate coverage/index.html
```
Open `d:\linkedOut\server\coverage\index.html` in any browser to inspect line-by-line and branch-by-branch highlights.

### Frontend (`client/`)
```powershell
cd d:\linkedOut\client
npm test               # Run all 8 Vitest component/unit tests
npm run test:coverage  # Run tests + generate coverage/index.html
```
Open `d:\linkedOut\client\coverage\index.html` in any browser to inspect frontend V8 branch coverage.
