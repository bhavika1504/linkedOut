# LinkedOut — 4-Member Team Distribution Plan

> **Project:** LinkedOut (MERN Stack Evolution of CareerHub)  
> **Tech Stack:** React 18 (Vite) · Node.js · Express 4 · MongoDB / Mongoose (+ In-Memory Mock Store Fallback) · JWT Auth  
> **Domain Reference:** [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md)  
> **Reference Inspiration:** `CareerHub/` (Django Prototype) mapped to LinkedOut's Bounded Contexts

---

## 1. Strategic Alignment: CareerHub -> LinkedOut

| CareerHub (Django) Feature | LinkedOut (React + Express + MongoDB) Equivalent |
|---|---|
| `CustomUser`, `JobSeeker`, `Employer` auth | `User` (`student` / `recruiter` / `admin`) + JWT Auth + Demo Quick-Login |
| `JobSeeker` profile & `gen_resume` (Modern / Professional / Creative) | **Career Twin** (`CareerTwin`) + Auto-calculated **Profile Completion Score** + 3-Template **ATS Resume Builder** (`html2pdf.js` PDF export) |
| `Job`, `Category`, `Company` directory, Search & Filters | **Job Listings** (`Job`) with **Eligibility Criteria**, **Smart Matching / Match Score**, Category/Skill tags, and **Companies Directory** |
| `Application` status (`pending` -> `accepted`/`rejected`) | **Application Lifecycle** (`Applied` -> `Under Review` -> `Shortlisted` -> `Interview Scheduled` -> `Selected` / `Rejected`) + append-only **Application Timeline** + Student withdrawal |
| `Topic`, `Question`, `QuizAttempt`, `GlobalRanking` | Timed **Skill Assessments** (`Assessment`, `AssessmentResult`) + automatic **Verified Skill** badges on Career Twin + **Global Ranking Leaderboard** |
| `employer_dashboard` & `job_seeker_dashboard` | Role-aware **Recruiter Dashboard** (Post/Edit/Toggle Jobs, Applicant Ranking & Pipeline) & **Student Dashboard** (Applications, Skill Badges, Career Overview) |

---

## 2. Team Structure & Ownership (4 Members)

The workload is divided across LinkedOut's **Bounded Contexts** so every team member owns an end-to-end vertical slice (Backend Controller/Routes + Frontend Views/Components) with minimal merge conflicts.

### Member 1 — Bhavika Mulani (`@bhavika1504`) · Identity, Auth & Platform Shell Lead
- **Bounded Context:** Identity & Auth + Core Platform Shell
- **Backend Ownership (`server/`):**
  - `server.js` entry point, CORS, JSON parsing, error-handling middleware, health check (`/api/health`)
  - `config/db.js`, `middleware/authMiddleware.js` (`protect`, `authorize`)
  - `controllers/authController.js` & `routes/authRoutes.js` (`register`, `login`, `demo`, `me`)
  - `utils/mockStore.js` seed data & `seeds/seedDatabase.js`
  - Companies directory endpoint (`GET /api/jobs/companies` or `GET /api/companies`)
- **Frontend Ownership (`client/src/`):**
  - `context/AuthContext.jsx` & `services/api.js` (Axios/Fetch wrapper with Bearer JWT injection & 401 handling)
  - `components/Navbar.jsx`, `components/Footer.jsx`, `components/ProtectedRoute.jsx`
  - `pages/HomePage.jsx` (CareerHub-inspired Hero, live search bar, featured jobs, categories, "How It Works")
  - `pages/AuthPage.jsx` (Login, Register with `student`/`recruiter` role toggle, 1-click Demo Login)
  - `pages/CompaniesPage.jsx` (Company cards & active openings modal/drawer)
- **Deliverables & Acceptance Criteria:**
  - Server boots cleanly with or without MongoDB running.
  - JWT persists across reloads; unauthenticated routes redirect or prompt cleanly.

---

### Member 2 — Diya Shah (`@DiyaShah25`) · Career Twin & ATS Resume Builder Lead
- **Bounded Context:** Career Profile
- **Backend Ownership (`server/`):**
  - `models/CareerTwin.js` (Personal Info, Education, Skills, Projects, Experience, Certifications, Preferences)
  - `controllers/careerTwinController.js` & `routes/careerTwinRoutes.js`:
    - `GET /api/career-twin/me` (fetch or auto-initialize student's Career Twin)
    - `PUT /api/career-twin/me` (update sections & recalculate `profileCompletion` 0–100)
    - `GET /api/career-twin/:userId` (recruiter view of an applicant's Career Twin)
- **Frontend Ownership (`client/src/`):**
  - `pages/CareerTwinPage.jsx` (tabbed editor for Personal, Education, Skills, Projects, Experience, Certifications, Preferences + live Profile Completion meter)
  - `pages/ResumeBuilderPage.jsx` (CareerHub-inspired Resume Maker auto-filled from Career Twin, supporting **Modern**, **Professional**, and **Creative** templates, live preview, custom accent toggle, and 1-click PDF download via `html2pdf.js`)
- **Deliverables & Acceptance Criteria:**
  - Editing any section updates `profileCompletion` in real time per the rubric in `UBIQUITOUS_LANGUAGE.md` (+20/+20/+20/+20/+10/+10).
  - All 3 ATS resume templates render cleanly on A4/Letter and export crisp PDFs.

---

### Member 3 — Heer Mehta (`@heer00`) · Job Market, Smart Matching & Recruiter Portal Lead
- **Bounded Context:** Job Market + Application Tracking
- **Backend Ownership (`server/`):**
  - `models/Job.js` & `models/Application.js`
  - `utils/matching.js` (**Match Score** calculator comparing Career Twin skills against `requiredSkills` and `preferredSkills` + eligibility check against `minCgpa`, `allowedBranches`, `graduationYears`)
  - `controllers/jobController.js` & `routes/jobRoutes.js` (`GET /api/jobs` with keyword/location/type/employmentType/category/date filters, `GET /api/jobs/:id`, `POST /api/jobs`, `PUT /api/jobs/:id`, `PATCH /api/jobs/:id/toggle` or `DELETE /api/jobs/:id`)
  - `controllers/applicationController.js` & `routes/applicationRoutes.js` (`POST /api/applications`, `GET /api/applications/me`, `GET /api/applications/job/:jobId`, `PATCH /api/applications/:id/status`, `DELETE /api/applications/:id` for withdrawing `Applied` applications)
- **Frontend Ownership (`client/src/`):**
  - `pages/JobsPage.jsx` (Filterable job board with real-time Match Score badges & eligibility indicators)
  - `components/JobDetailModal.jsx` (Full description, responsibilities, eligibility check, 1-click Apply with optional note)
  - `pages/RecruiterDashboardPage.jsx` (Post/Edit/Close Job modal, job stats, Applicant Pipeline sorted by Match Score, Status transition controls with Recruiter Notes & Interview Date, inspect applicant's Career Twin)
  - `pages/StudentDashboardPage.jsx` (Application Lifecycle tracker with expandable **Application Timeline** & Withdraw option)
- **Deliverables & Acceptance Criteria:**
  - Duplicate applications are blocked (`409` / `400`) both in MongoDB and `mockStore`.
  - Recruiter status updates append immutable entries to `application.timeline`.

---

### Member 4 — Nigam Sanghvi (`@nigamsanghvi`) · Skill Verification, Assessments & Global Leaderboard Lead
- **Bounded Context:** Skill Verification
- **Backend Ownership (`server/`):**
  - `models/Assessment.js` & `models/AssessmentResult.js`
  - `controllers/assessmentController.js` & `routes/assessmentRoutes.js`:
    - `GET /api/assessments` (list assessments + user's completion status, without leaking `correctIndex`)
    - `GET /api/assessments/:id` (start timed quiz payload without `correctIndex`)
    - `POST /api/assessments/:id/submit` (grade answers, compute score/percentage + time bonus, save `AssessmentResult`, auto-verify matching `skillTag` on student's `CareerTwin` if `percentage >= passingScorePercentage`)
    - `GET /api/assessments/results/me` (attempt history)
    - `GET /api/assessments/leaderboard` (CareerHub-inspired **Global Ranking** aggregating best/total scores, verified skill count, and speed badge)
- **Frontend Ownership (`client/src/`):**
  - `pages/AssessmentsPage.jsx` (Filterable by category/difficulty, shows Verified badges & retake/score status)
  - `components/QuizRunnerModal.jsx` (Countdown timer, question progress bar, answer selection, instant breakdown with `explanation` + `canvas-confetti` celebration on pass)
  - `pages/LeaderboardPage.jsx` (Global Ranking table with Gold/Silver/Bronze medals, current user highlight, and personal attempt breakdown)
- **Deliverables & Acceptance Criteria:**
  - Passing an assessment (`>= 70%`) immediately sets `verified: true` and `verifiedScore` on the student's Career Twin skill (creating the skill entry if not yet listed).
  - Quiz grading occurs strictly on the server so `correctIndex` is never exposed before submission.

---

## 3. Shared API Contracts & Conventions

1. **Naming:** Strictly follow [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md) (`CareerTwin`, `Job`, `Application`, `Assessment`, `AssessmentResult`, `matchScore`, `profileCompletion`).
2. **Response Envelope:**
   ```json
   { "success": true, "data": {}, "message": "Optional status note" }
   ```
3. **Database Resilience:** Every controller tries Mongoose first and falls back cleanly to `server/utils/mockStore.js` when MongoDB is disconnected, so all 4 members can develop and demo independently.

---

## 4. 4-Week Execution Roadmap

| Week | Milestone | Key Outputs Across Team |
|---|---|---|
| **Week 1** | Foundation & Contracts | Express server + Auth + MongoDB/MockStore + React Vite shell + Navigation + Demo Login |
| **Week 2** | Core Data & CRUD | Career Twin Editor (M2), Job Listings & Filters (M3), Assessments Catalog & Quiz Runner (M4), Home & Companies (M1) |
| **Week 3** | Smart Workflows | ATS 3-Template Resume + PDF Export (M2), Match Score + Apply + Recruiter Pipeline (M3), Auto Skill Verification + Global Leaderboard (M4) |
| **Week 4** | Integration & QA | End-to-end role walkthroughs (`student` & `recruiter`), responsive polish, seed script (`npm run seed`), final presentation prep |
