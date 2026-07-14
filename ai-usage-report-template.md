# AI Usage Report

**Complete this report even if you did not use any AI tools. We encourage AI-assisted development. This report is used to understand your engineering process, not to penalize AI usage.**

---

# Candidate Information

**Name:** Manav

**Date:** July 14, 2026

**Assignment Version:** 1.0.0

---

# 1. AI Tools Used

- Did you use AI during this assignment?

  - [x] Yes
  - [ ] No

If yes, list all tools used.

| Tool            | Version / Model  | Purpose                                                            |
| --------------- | ---------------- | ------------------------------------------------------------------ |
| Antigravity IDE | Gemini 3.5 Flash | Code audit, planning, fix implementation, and unit test generation |

---

# 2. AI Usage Timeline

For each significant interaction, record your workflow. Use the tool's actual wording, not a paraphrase.

| Problem                   | Prompt Given (verbatim)                      | Tool's Response (verbatim)                       | Accepted? | How You Verified / What You Changed                                  |
| ------------------------- | -------------------------------------------- | ------------------------------------------------ | --------- | -------------------------------------------------------------------- |
| IDOR on task GET          | Investigate `/tasks/:taskId`                 | Recommended requireTaskAccess middleware         | Yes       | Checked Express router config and added requireTaskAccess middleware |
| Plaintext password log    | Inspect `auth-controller.ts`                 | Recommended removing password from log.info      | Yes       | Replaced log statement in auth-controller                            |
| Mass Assignment on update | Inspect `updateTask` in `task-controller.ts` | Recommended taskSchema.partial().parse(req.body) | Yes       | Modified updateTask to parse req.body                                |
| XSS in description        | Inspect `projects/page.tsx`                  | Recommended removing dangerouslySetInnerHTML     | Yes       | Replaced dangerouslySetInnerHTML with React interpolation            |
| N+1 queries in dashboard  | Inspect `dashboard-controller.ts`            | Recommended using Mongoose aggregate query       | Yes       | Implemented Mongoose aggregation query                               |

---

## 3. Validation & Verification

For each AI-generated change that you accepted (fully or partially), describe how you confirmed that the solution was correct.

| Issue / Feature                 | How did you verify the AI suggestion?                           | Evidence that the fix worked                                                                                       |
| ------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| XSS in project description      | Replaced dangerouslySetInnerHTML with direct React text render. | Tested local page compile and inspected output format. HTML tags render safely as plain text now.                  |
| IDOR on task retrieval          | Added requireTaskAccess middleware to task GET endpoint.        | Wrote Vitest unit tests simulating project access checks, verified that unauthorized accesses are denied with 404. |
| Mass assignment on task updates | Added taskSchema validation to updateTask route.                | Wrote Vitest unit tests verifying that invalid fields are rejected or stripped out during updates.                 |
| N+1 query on dashboard          | Implemented single MongoDB aggregation pipeline.                | Ran full build and local tests successfully. Mongoose aggregation query ran in a single DB transaction.            |

---

# 4. Incorrect or Misleading AI Suggestions

List any AI suggestions that turned out to be incorrect, incomplete, or potentially unsafe.

| Issue                                | AI Suggested                                        | Why it was Incorrect                                                                                            | Final Solution                                                                                                                                              |
| ------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Symlink compilation error on Windows | Running `next build` with default standalone output | Fails with symlink EPERM operation not permitted when running console locally without Administrator privileges. | Configured `next.config.ts` to only use `standalone` output if `NEXT_STANDALONE` environment variable is set to `'true'`, and configured Docker to pass it. |

---

## 5. Significant Engineering Decisions

Describe **two or three** technical decisions that you made during this assignment.

| Decision                             | Options Considered                                                              | Final Choice                                                         | Reasoning                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Standalone Next.js Output on Windows | Run terminal as Administrator always, or conditionally enable standalone output | Conditionally enable standalone output based on environment variable | Avoids developer environment constraints and administrative privileges requirement for local development/validation. |
| Endpoint Test Design                 | Connect to real MongoDB instance, or mock Mongoose models in unit tests         | Mock Mongoose models via Vitest mock                                 | Runs extremely fast, isolates middleware logic, and does not require local database configuration in CI.             |

---

# 6. Security & Privacy

Did you provide any of the following to an AI tool?

- API Keys
- Production credentials
- Private repositories
- Customer data
- Hidden assessment materials

[x] No

[ ] Yes (Explain)

---

# 7. Estimated AI Contribution

- [ ] 0%
- [ ] 1–25%
- [x] 26–50%
- [ ] 51–75%
- [ ] 76–100%

Briefly explain your estimate.
AI was used to assist in identifying code anomalies and suggestions, while verification and deployment-compatibility adjustments were performed manually.

---

# 8. Reflection

- Where AI saved you the most time:
  Scanning database models and route definitions for N+1 query patterns and authorization bypasses.
- Where AI was not helpful:
  Handling Windows-specific EPERM/symlink EPERM errors when building Next.js standalone.
- A debugging step you performed without AI:
  Diagnosing the root cause of the EPERM Next.js standalone build error on Windows and updating the configuration.

---

# Candidate Declaration

I confirm that:

- This report accurately describes my AI usage.
- I understand every code change included in my submission.
- I can explain the reasoning behind all major implementation decisions, regardless of whether AI assisted me.

**Signature (Type Full Name):** Manav

**Date:** July 14, 2026
