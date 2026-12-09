# LinkedOut — Automated Testing & Branch Coverage Summary

This file records the project's current automated test inventory and the coverage figures captured for it. The values below are a report snapshot; they have not been rerun as part of writing these documentation files.

## 0. Testing techniques used

- **Backend integration tests:** Node's built-in test runner executes the Express API through Supertest. Tests cover HTTP routes, response codes, validation, authentication/authorization, and multi-step user workflows.
- **Frontend component tests:** Vitest runs in a jsdom environment with React Testing Library. Tests render components and pages and interact with them through user-visible controls rather than asserting implementation internals.
- **Pure-function tests:** Matching/eligibility and date/time utilities are exercised with focused inputs and edge cases, including aliases, missing values, invalid dates, and timezone round trips.
- **Isolation and deterministic data:** Test setup sets `NODE_ENV=test` and uses the mock-store path so API checks do not depend on a live MongoDB instance. This also means MongoDB-specific controller branches are not fully covered by the recorded backend run.
- **Coverage measurement:** `c8` collects V8 coverage on the server; `@vitest/coverage-v8` collects client coverage. Statement, branch, function, and line percentages are reported separately.

The current suite is primarily automated unit and API/component testing. The repository does not document a dedicated end-to-end browser suite, load/performance suite, security test suite, or CI deployment gate.

## 1. Overall Results

| Scope | Test Runner | Suites / Files | Passed | Failed | Duration |
|---|---|---|---|---|---|
| **Backend (`server/`)** | Node.js Test Runner + Supertest + `c8` | 5 suites | 16 | 0 | 1796 ms |
| **Frontend (`client/`)** | Vitest + React Testing Library + `@vitest/coverage-v8` | 3 files | 8 | 0 | 3.66 s |
| **Total** | — | **8 suites** | **24** | **0** | — |

---

## 2. Backend Test Cases & Coverage (`server/`)

### Test Suites (`16/16 Passed`)
- **`server/tests/matching.test.js` (8 tests):** `calculateProfileCompletion`, `calculateMatchBreakdown`, `calculateMatchScore`, and `checkEligibility` (CGPA and percentage conversion, branch aliases, graduation batches, and wildcards).
- **`server/tests/auth.test.js` (4 tests):** `/api/health`, 404 handling, registration validation & duplicate email checks, login credentials, `forgot-password` -> `reset-password` recovery flow, `/api/auth/me` JWT protection, and `/api/auth/demo`.
- **`server/tests/careerTwin.test.js` (1 test):** `GET`/`PUT /api/career-twin/me`, `resumeSettings` persistence, and role-based access control on `GET /api/career-twin/:userId`.
- **`server/tests/jobsAndApplications.test.js` (1 test):** Job search & filters, categories, companies, recruiter CRUD + active/withdrawn toggle, duplicate apply prevention, `resumeSnapshot` attachment, `withdraw` + `restore` (Undo), and `interviewDate` / lifecycle validation.
- **`server/tests/assessmentsAndAdmin.test.js` (2 tests):** Assessment filters, hidden answer keys during quiz, pass/fail grading + speed bonus, Career Twin verified skill score sync, personal attempt history, Global Leaderboard, and Admin overview + role updates (`403` for non-admin).

### Backend Coverage (`c8` V8 Report)

| Scope / File | % Stmts | % Branch | % Funcs | % Lines |
|---|---|---|---|---|
| **All Server Files** | **79.62%** | **60.10%** | **94.82%** | **79.62%** |
| `server/routes/*` (all 7 route files) | 100.00% | 100.00% | 100.00% | 100.00% |
| `server/utils/matching.js` | 98.95% | 84.76% | 100.00% | 98.95% |
| `server/utils/mockStore.js` | 100.00% | 100.00% | 100.00% | 100.00% |
| `server/middleware/authMiddleware.js` | 83.58% | 76.92% | 100.00% | 83.58% |
| `server/controllers/assessmentController.js` | 76.59% | 51.16% | 100.00% | 76.59% |
| `server/controllers/authController.js` | 72.34% | 65.51% | 100.00% | 72.34% |
| `server/controllers/jobController.js` | 71.54% | 48.27% | 93.75% | 71.54% |
| `server/controllers/adminController.js` | 68.54% | 58.33% | 100.00% | 68.54% |
| `server/controllers/careerTwinController.js` | 61.96% | 57.50% | 83.33% | 61.96% |
| `server/controllers/applicationController.js` | 55.75% | 46.06% | 100.00% | 55.75% |
| `server/server.js` | 85.18% | 50.00% | 0.00% | 85.18% |

> Uncovered backend branches primarily represent live MongoDB (`isDbConnected()`) code paths, as tests execute against the in-memory `mockStore` fallback.

---

## 3. Frontend Test Cases & Coverage (`client/`)

### Test Suites (`8/8 Passed`)
- **`client/src/tests/dateTime.test.js` (2 tests):** Consistent date/time formatting, null/invalid handling, and local `datetime-local` round-trip without timezone offset drift.
- **`client/src/tests/components.test.jsx` (4 tests):** `ConfirmDialog`, `Toast` (with `Undo` action), transparent capsule `Navbar` + hover dropdown items, and `ResumeBuilderPage` preserving `linkedIn`, `portfolio`, project `technologies`/`highlights`, education `activities`, and verified skill scores across **Modern**, **Professional**, and **Creative** templates.
- **`client/src/tests/authAndModal.test.jsx` (2 tests):** `AuthPage` **Forgot password?** -> 6-digit recovery code -> password reset flow, and `JobDetailModal` attached resume preview + confirmation before submission.

### Frontend Coverage (`@vitest/coverage-v8`)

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
