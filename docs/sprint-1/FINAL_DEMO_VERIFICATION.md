# Final Demo Verification · Sprint 1

**Owner:** David Ungureanu (technical QA and demo verification)
**Related issues:** #1, #2, #3, #4, #23, #24
**Date tested:** 2026-09-27

## 1. Tested snapshot

| Item | Value |
|---|---|
| Branch | `main` (merged into `docs/issue-21-david-ai-log`, fast-forward) |
| Commit SHA | `3ca5ff33fe479d7cf622c57b5bc55518acaee2af` |
| OS | Windows 11 Version 25H2 (Build 26200.9457) |
| Node.js | v24.14.1 (meets Vite's requirement of ^20.19.0 or >=22.12.0) |
| npm | 11.11.0 |
| Browser | Google Chrome 153.0.8010.53 (64-bit) |

## 2. Commands run

```bash
git fetch --all
git merge origin/main
git rev-parse HEAD
npm ci
npm run dev
npm test
```

## 3. Automated results

| Command | Result |
|---|---|
| `npm ci` | Succeeded (the app started with `npm run dev` afterwards) |
| `npm test` (server) | All passed on Windows (suite contains 13 server tests, including the 8 new ones) |
| `npm test` (client) | All passed on Windows (1 client test) |
| `npm run build` | Not run on Windows at this SHA; see the note below |

Note: the same SHA plus the new regression tests was also run by Claude (AI assistant) on a separate copy of the repository in a Linux VM (Node v22.23.2, npm 10.9.8): `npm ci` succeeded, `npm test` passed 13/13 server and 1/1 client, and `npm run build` succeeded (server compiled, client built with Vite). That run is recorded in my AI log; it does not replace my own run above.

## 4. CI on GitHub

| Item | Value |
|---|---|
| Workflow run | CI check on commit [3ca5ff3](https://github.com/madmalli05/SOEN341-Randoms/commit/3ca5ff33fe479d7cf622c57b5bc55518acaee2af) (Actions tab) |
| Status | Passed |
| Steps executed | Install, test and build ran |
| Steps skipped | None |

## 5. Manual browser checks

Synthetic data only. The app was run with `npm run dev` and opened at http://localhost:5173 (API at http://localhost:3001). Files used: `Project_Sprint1.pdf` (course brief, no personal data), a synthetic `qa-test.docx`, a synthetic `qa-test.txt`, and `qa-big.pdf` (5,242,881 bytes, 1 byte over the limit).

| # | Story | Check | Expected | Actual | Result |
|---|---|---|---|---|---|
| 1 | US-03 | Open the profile page | Profile form loads with the demo user's data | Profile form shown with data | Pass |
| 2 | US-03 | Change the headline and save | Success message; new value shown | Saved; new value shown | Pass |
| 3 | US-03 | Save with the full name empty | Error message; data not saved | Error shown | Pass |
| 4 | US-04 | Upload a small PDF | Accepted; listed with name, size and date | Listed | Pass |
| 5 | US-04 | Upload a DOCX | Accepted and listed | Listed | Pass |
| 6 | US-04 | Upload a `.txt` file | Rejected with a clear error | Error message shown (exact text not recorded) | Pass |
| 7 | US-04 | Upload a PDF over 5 MB | Rejected with a clear error | Error message shown (exact text not recorded) | Pass |
| 8 | US-04 | Remove an uploaded resume | Removed from the list | Removed | Pass |
| 9 | US-03/04 | Reload the page (F5) with the server running | Profile change and resumes still shown | Still shown | Pass |
| 10 | US-03/04 | Stop and restart the server, then reload | Default profile and empty list (in-memory prototype) | Back to default | Pass |
| 11 | US-01 | Register an account | Registration available | Absent on this SHA: no registration route or UI | Not available |
| 12 | US-02 | Sign in and sign out | Login and logout available | Absent on this SHA: no login/logout route or UI | Not available |

## 6. Regression tests added

All in `server/test/resume-upload-limits.test.ts`:

| Test | What it covers |
|---|---|
| accepts a DOCX resume | DOCX MIME type is accepted (201) |
| accepts a PDF of exactly 5 MB | Upper size boundary is inclusive (201) |
| rejects a PDF larger than 5 MB and does not list it | 413 with "Resume must be 5 MB or smaller."; nothing added to the list |
| rejects an upload with no file | 400 with "Choose a PDF or DOCX resume." |
| returns 404 when deleting an unknown resume | 404 for a missing id |
| rejects a whitespace-only full name | Name is trimmed before validation (400) |
| rejects a headline longer than 120 characters | Maximum headline length (400) |
| keeps the previous profile when an update is rejected | A failed update does not change stored data |

## 7. Features available for the demo

- Profile view and edit with validation (US-03)
- Resume upload (PDF and DOCX), listing and removal, with type and size checks (US-04)
- Registration and login (US-01, US-02): not on `main` at the tested SHA

## 8. Limitations

- Profile and resume data are kept in memory and reset when the server restarts; uploaded file bytes are not stored.
- The demo uses one synthetic user until authentication is integrated.
- Automated API tests are not a substitute for the manual UI checks in section 5.
- Type checking is by MIME type only; file contents are not inspected.
- Branch protection on `main`: not verified.

## 9. Other acceptance reports

Amal's independent acceptance report: [AMAL_MANUAL_ACCEPTANCE.md](AMAL_MANUAL_ACCEPTANCE.md) (merged in PR #33).

- **Her SHAs:** API checks on `0f5f813` (compiled server, Linux). Her earlier manual checks were on `6db0f6a` (macOS, Node v24.21.0). Her report states no application-code changes between the two.
- **Her results:** API checks A01–A10 passed: health check, profile validation, resume listing, `.txt` rejected (400), 5 MB boundary (5,242,880 bytes accepted, 5,242,881 bytes rejected with 413), data kept while the server runs and reset on restart.
- **Not covered by her run:** browser UI checks (localhost was blocked in her environment). My section 5 rows 1–10 are browser checks on `3ca5ff3` and cover that gap.
- **Registration/login:** she reports them unavailable in her snapshot. This matches my rows 11–12.
- **App-code changes between `0f5f813` and `3ca5ff3`:** none (`git log 0f5f813..3ca5ff3 -- client server package.json package-lock.json` is empty).

## 10. Unresolved blockers

| Blocker | Owner | Issue |
|---|---|---|
| Registration, login and logout not on `main` at the tested SHA | Haroune | #1, #2 |
| Setup docs say "Node 20 or newer", but Vite requires Node ^20.19.0 or >=22.12.0 | README / demo guide owner | #31 |
| Branch protection on `main` not verified | Ahmad (repository owner) | none |
