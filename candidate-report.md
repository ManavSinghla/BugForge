# BugForge Investigation & Remediation Report

**Prepared by:** Manav
**Date:** July 14, 2026
**Assignment Version:** 1.0.0

---

## 1. Executive Summary

BugForge is a collaborative project management service consisting of a React/Next.js frontend and an Express API backend using MongoDB. Over a structured investigation and testing timeline, several security, performance, code quality, and operational defects were identified and remediated.

All changes were implemented incrementally under Git with meaningful commit messages. The repository remains fully buildable and all automated test suites pass successfully.

---

## 2. Issues Found, Severity, Impact, and Root Cause

### 2.1 Security: Insecure Direct Object Reference (IDOR) on Task Retrieval

- **Severity:** Critical
- **Impact:** Any logged-in user could fetch task details for any task ID in the database, regardless of whether they belonged to the parent project or had authorization.
- **Root Cause:** The `GET /api/v1/tasks/:taskId` route in `routes/index.ts` was protected only by `requireAuth` (verifying session existence) but lacked the `requireTaskAccess` middleware.

### 2.2 Security: Plaintext Password Logging

- **Severity:** High
- **Impact:** Plains-text user passwords were logged to standard application output on every login attempt, violating security compliance policies (OWASP A09:2021-Security Logging and Monitoring Failures).
- **Root Cause:** In `auth-controller.ts`, `req.log.info({ email: input.email, password: input.password })` logged the plaintext password directly.

### 2.3 Security: Parameter Injection / Mass Assignment in updateTask

- **Severity:** High
- **Impact:** A malicious client could pass arbitrary fields in the body of `PATCH /api/v1/tasks/:taskId` (e.g. changing `createdBy`, modifying `project` ID) and write them directly to the database.
- **Root Cause:** `updateTask` in `task-controller.ts` directly passed the unvalidated `req.body` casted as a generic object to `TaskModel.findByIdAndUpdate`.

### 2.4 Security: Cross-Site Scripting (XSS) in Projects View

- **Severity:** High
- **Impact:** User-provided project descriptions containing HTML tags or `<script>` tags were rendered as active HTML, enabling arbitrary JavaScript execution in the browser.
- **Root Cause:** In `apps/web/app/(dashboard)/projects/page.tsx`, the project description was rendered using `dangerouslySetInnerHTML`.

### 2.5 Performance: N+1 Database Queries on Dashboard

- **Severity:** Medium
- **Impact:** Retreiving the dashboard caused a separate `countDocuments` query for every active project, creating a performance bottleneck as the user's project count grew.
- **Root Cause:** In `dashboard-controller.ts`, `Promise.all` mapped over projects to execute `countDocuments` individually.

### 2.6 Performance: Missing Task Assignee Index

- **Severity:** Medium
- **Impact:** Scanning assigned tasks for a user required collection scans when task volume grew, causing slower response times on the dashboard and tasks list.
- **Root Cause:** The Task schema lacked an index on the `assignee` and `status` fields.

### 2.7 Performance: Infinite React Rerendering Loop

- **Severity:** High
- **Impact:** The user's dashboard page was locked in an infinite state-update and render cycle, consuming high CPU/memory and causing UI lag.
- **Root Cause:** In `apps/web/app/(dashboard)/dashboard/page.tsx`, a `useEffect` updated `renderVersion` when `renderVersion` changed, triggering another render endlessly.

### 2.8 Code Quality: Memory Leak in Notification Poller

- **Severity:** Low
- **Impact:** Continuous background intervals accumulated, consuming client browser memory when navigation happened.
- **Root Cause:** In `app-shell.tsx`, `setInterval` inside `useEffect` did not return a cleanup function to clear the interval.

### 2.9 Operational Readiness: Docker Next.js Build Env Var Issue

- **Severity:** High
- **Impact:** The Next.js frontend compiled with a fallback localhost API URL, failing to route API calls through the Nginx reverse proxy when deployed.
- **Root Cause:** Next.js embeds environment variables prefixing with `NEXT_PUBLIC_` at build time. The Dockerfile and Compose setup only configured them at runtime.

---

## 3. Fixes Made and Alternatives Considered

### 3.1 Security Fixes

- **IDOR**: Bound `requireTaskAccess` to `GET /tasks/:taskId`.
  - _Alternatives considered_: Checking access inside the controller, but middleware reuse keeps routing clean and centralized.
- **Logging**: Removed `password` from `req.log.info` in `auth-controller.ts`.
- **Mass Assignment**: Added `taskSchema.partial().parse(req.body)` inside `updateTask` to validate and sanitize inputs.
- **XSS**: Replaced `dangerouslySetInnerHTML` with normal React text interpolation (`{project.description}`).

### 3.2 Performance Fixes

- **N+1 Count**: Replaced mapped counts with a single `TaskModel.aggregate` query grouping by project ID.
- **Indexes**: Added compound index `{ assignee: 1, status: 1 }` on `TaskModel`.
- **Rerendering Loop**: Removed `renderVersion` state and the `useEffect` trigger from `DashboardPage`.

### 3.3 Operational Fixes

- **Dockerfile & Compose**: Added `ARG NEXT_PUBLIC_API_URL` to `apps/web/Dockerfile` and mapped it as a build argument in `docker-compose.yml`. Made standalone mode build-conditional using `NEXT_STANDALONE=true` so that local Windows development builds don't fail due to EPERM symlink restrictions.
- **Error Handler**: Intercepted Mongoose `CastError` to return `400 Bad Request` and masked raw 500 error messages under `Internal Server Error` while logging them properly via `req.log.error`.
- **Memory Leak**: Returned `() => clearInterval(interval)` inside the notification poller.

---

## 4. Tests and Manual Verification Performed

### 4.1 Automated Tests

- Created unit tests inside `apps/api/tests/middleware.test.ts` to test:
  - `requireTaskAccess` behavior under mocked models (success and 404).
  - `errorHandler` mapping of `CastError` to status 400.
  - `errorHandler` masking and logging of 500 errors.
- Ran all Vitest tests via `pnpm test`. All 6 tests passed successfully.

### 4.2 Manual Verification

- Validated typechecking (`tsc --noEmit`) and linting (`eslint`) across the monorepo workspace.
- Built the project locally using `pnpm build` to confirm static generation and TypeScript types build cleanly.

---

## 5. Remaining Risks and Recommended Follow-Up Work

- **API Rate Limiting**: The API lacks rate limiting, which poses a risk of DDoS attacks on endpoints like login and register. We recommend adding `express-rate-limit` middleware.
- **Token Rotation**: Current JWT setup does not support reuse detection for refresh tokens. In a production environment, implementing refresh token rotation is recommended.
