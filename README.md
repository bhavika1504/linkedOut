# LinkedOut

LinkedOut is a full-stack career platform for students and recruiters. Students can build a Career Twin profile, create an ATS-friendly resume, find and apply for jobs, and verify skills through assessments. Recruiters can publish jobs and review applicants.

## Features

- Student, recruiter, and admin accounts with JWT authentication
- Career Twin profiles with profile completion tracking
- Resume builder with multiple templates and PDF export
- Job search, eligibility checks, and skill-based match scores
- Application tracking with status history
- Timed skill assessments, verified skill badges, and a leaderboard
- Gemini-assisted resume summary drafting from a student's Career Twin
- Recruiter dashboards for job and applicant management
- In-memory demo data when MongoDB is unavailable

## Tech stack

- **Frontend:** React 18, Vite
- **Backend:** Node.js, Express 4
- **Database:** MongoDB with Mongoose; in-memory mock data fallback
- **Authentication:** JWT

## Requirements

- Node.js 18+ and npm
- MongoDB is optional for local demos. The API falls back to its in-memory mock store if MongoDB is unavailable.

## Run locally

Open two terminals from the project root.

### 1. Start the API

```bash
cd server
npm install
npm run dev
```

The API runs at `http://localhost:5000`. It reads an optional `server/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/linkedout
JWT_SECRET=replace-with-a-private-secret
GEMINI_API_KEY=your-gemini-api-key
```

When `MONGODB_URI` is omitted, the server uses the local MongoDB URL shown above and falls back to mock data if it cannot connect. Set a private `JWT_SECRET` for deployments.

The resume summary assistant uses `GEMINI_API_KEY` on the server. Optionally set `GEMINI_MODEL` to choose a Gemini model; the default is `gemini-2.5-flash`. The API key is never sent to the browser.

### 2. Start the web app

```bash
cd client
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The development server proxies `/api` requests to the API on port 5000.

## Demo access

Use **Demo Login** on the sign-in page to enter the sample environment without creating an account. Demo Login uses one shared in-memory seed dataset across student, recruiter, and admin panels, even when MongoDB is connected. Create or sign in to a regular account to use MongoDB-backed records.

## Useful commands

Run these from the relevant `client` or `server` directory:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the frontend or backend development server |
| `npm start` | Start the backend server |
| `npm run build` | Build the frontend for deployment (`client` only) |
| `npm run seed` | Seed the database (`server` only) |
| `npm test` | Run the package's tests |

## Project structure

```text
client/   React application and Vite configuration
server/   Express API, models, routes, controllers, and mock data
```

For the domain vocabulary and API concepts, see [UBIQUITOUS_LANGUAGE.md](./UBIQUITOUS_LANGUAGE.md). For team ownership and planned feature areas, see [TEAM_DISTRIBUTION_PLAN.md](./TEAM_DISTRIBUTION_PLAN.md). Project and test notes are in [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) and [TESTING_SUMMARY.md](./TESTING_SUMMARY.md).
