# LinkedOut Deployment Guide

This guide describes how to deploy the current React/Vite and Express/MongoDB application. It documents the deployment behavior present in this repository; it is not a claim that the application has already been deployed to a production environment.

## Architecture and serving options

- The React client is built with Vite (`client/dist`).
- The Express API listens on `PORT` (default `5000`) and exposes routes under `/api`.
- MongoDB is accessed through Mongoose. `MONGODB_URI` selects the database.
- If MongoDB cannot be reached, the application logs a warning and controllers may use the in-memory mock store. This is useful for demos, but that store is process-local and volatile. Do not treat it as durable production storage.
- `server/server.js` serves `client/dist` as a single-service deployment when that directory exists. Otherwise, the API runs without serving the frontend; during development Vite proxies `/api` to port 5000.

## Build and start

From the repository root:

```bash
cd client
npm ci
npm run build
cd ../server
npm ci
npm start
```

For a single service, deploy the repository with both dependency installs/build and run the server with `client/dist` present. For a split deployment, publish `client/dist` on a static host and run the Express service separately; configure the frontend API base URL in `client/src/services/api.js` for the public API origin and set CORS on the API to allow only the deployed frontend origin. The current server uses open `cors()` configuration, so tighten it before exposing a production service.

## Runtime configuration

Set these as deployment secrets/environment variables on the API service:

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | Platform dependent | HTTP listen port; defaults to `5000`. |
| `MONGODB_URI` | Yes for durable data | MongoDB connection string for the deployment database. |
| `JWT_SECRET` | Yes | Private, high-entropy signing secret for auth tokens. Replace any development value and keep it server-side. |
| `GEMINI_API_KEY` | Optional | Enables the resume-summary assistant. Keep it on the server. |
| `GEMINI_MODEL` | Optional | Gemini model override; defaults to `gemini-2.5-flash`. |
| `NODE_ENV` | Recommended | Set to `production`; `test` suppresses server startup. |

Do not commit `.env` files or expose server credentials through Vite/client variables. Set the MongoDB network allowlist, backups, and least-privilege database user in the MongoDB hosting account.

## Health checks and operations

- Configure the hosting provider's health check to request `GET /api/health`. It reports whether the API sees MongoDB or the mock-store fallback.
- Monitor API logs for Mongo connection warnings and unhandled errors. A healthy HTTP response with `mock-store-fallback` does not mean durable storage is available.
- Ensure the platform supports persistent runtime secrets and restarts the process after crashes. The mock store resets on restart.
- Seed optional starter records with `cd server && npm run seed`; run this only against the intended database.
- Schedule database backups and test restoration independently of application deployment.

## External data APIs for jobs and companies

For a single paid source that can cover both current job postings and company records, **Coresignal** is a practical candidate to evaluate. Its Jobs API offers job records; its company API provides company records. Pricing is public: the current monthly plans begin at **$49/month for Mini (2,500 credits)**, then $199/month Starter, $499/month Pro, and $1,000/month Growth; job postings cost one credit per record and full company records cost 20 credits. Check the live plan and endpoint coverage before purchase because credit rules and availability may change. [Coresignal pricing](https://coresignal.com/pricing/), [Jobs API](https://coresignal.com/solutions/jobs-data-api/)

For company enrichment specifically, **People Data Labs (PDL)** has a public Company Enrichment API. Its current company pricing page lists a free tier of up to 100 records/month and Pro starting at $100/month (1,000 records). PDL describes company records as refreshed monthly, so it is suitable for company profile enrichment, but should not be described as instant real-time company changes. [PDL company pricing](https://www.peopledatalabs.com/pricing/company)

**Adzuna** is another job listing API to assess for regional coverage. Its public terms say commercial products require a license after the 14-day evaluation period; commercial pricing is quote-based rather than a simple public subscription. It requires attribution when publishing listings. [Adzuna API](https://developer.adzuna.com/), [Adzuna terms](https://developer.adzuna.com/docs/terms_of_service)

For LinkedOut's student job search use case, evaluate source freshness, supported countries, job-link/redisplay rights, attribution, expired-listing handling, rate limits, and total credits against expected monthly traffic before choosing. Integrate providers behind a server-side adapter, normalize their fields into the existing `Job` shape, cache responses with a short TTL, and keep provider keys out of the browser. Verify the supplier's license permits job-board display and any derived matching/scoring use before launch.

