# Ahmad profile/resume acceptance - October 25, 2026

Issue #39; acceptance #50-#53; QA owner #44. Automated/API checks passed on the follow-up branch. Browser acceptance, peer review and merged-revision QA remain outstanding; these issues stay open.

## Revisions and scope

- Inspected main: `ff5ecefb56532540fb5788a2769dec21a0664b6c` (includes #77 profile/resumes, #80 layout, #81 PostgreSQL, #79 navigation, #82 jobs, #83 applications and #78 recruiter workflow).
- **Executed code revision:** `81ca579118b9e7dbbed75f32a21dd68cb905d37e`, branch `fix/issue-39-postgres-acceptance`, based directly on merged #78/main.
- PostgreSQL already persists `createUserStore` profile/resume metadata; filesystem storage already retains immutable bytes. This follow-up verifies that integration, adds real API process-restart coverage, and repairs `.env` loading for the Jest process. Recruiter access to the exact submitted version is implemented in merged #78 and is covered by its integration tests; the duplicate authorization code/test from the earlier #84 draft were removed during rebase. No schema, authentication or client/CSS changes.
- PR #78 merged as `ff5ecefb56532540fb5788a2769dec21a0664b6c`. The integrated application/recruiter API and dashboard are present in this executed base.

## Executed checks

Environment: Linux, Node v24.22.1, npm 11.9.0, Prisma 7.10.1, actual PostgreSQL 17.6 on isolated loopback port 55439, disposable `careerconnect_test` database and temporary resume directories. All accounts, postings and file fixtures are synthetic. The original local checkout was preserved and a separate source snapshot was used.

| Command/check | Actual result |
|---|---|
| `npm ci --ignore-scripts` | Passed; dependencies installed |
| `npm run db:generate` | Passed |
| `npm run db:deploy --workspace server` | Passed; committed migration applied to disposable development database |
| `npm run db:seed` | Blocked by runner Unix IPC permission error in the tsx CLI |
| `node --import tsx server/prisma/seed.ts` | Same seed source executed successfully without the tsx IPC wrapper |
| `npm test` with `TEST_DATABASE_URL` unset in the parent shell and URLs supplied through `.env` | Passed: server 8 suites / 54 tests; client 6 suites / 35 tests |
| `npm run build` | Server TypeScript and client TypeScript/Vite passed |
| `git diff --check` | Passed |

Native PostgreSQL was used because Docker was unavailable in this runner. Its single-UID sandbox required a test-only preload shim for PostgreSQL's UID/file-owner checks; the database still ran real PostgreSQL over TCP with real migrations/queries. This adaptation was outside the repository and was not applied to the app or a user's database. This is not a Docker Desktop setup verification. Normal developer/CI execution should use the repository's documented PostgreSQL/Docker setup and a disposable test database.

The final output is retained in [evidence/ahmad-2026-10-25-checks.txt](evidence/ahmad-2026-10-25-checks.txt). The repository's test preparation resets test data; never point `TEST_DATABASE_URL` at a database with valuable records.

## Acceptance mapping

| Case | Executed automated/API behavior | Status and outstanding work |
|---|---|---|
| #50 Save/recover profile | Saved all four fields; stopped the Node API child process, started a different PID using the same PostgreSQL database and file directory, logged in afresh and compared saved fields | API PASS. Browser display/reload and QA approval pending |
| #51 Invalid profile/isolation | Rejected invalid profile without replacing saved data; B inspected/edited B's profile and A's values remained unchanged | API PASS. Manual form validation/isolation and QA pending |
| #52 Resume lifecycle | PDF/DOCX upload and exact-byte download; candidate PDF inline headers, DOCX attachment; stable resume ID with new immutable version; metadata and all bytes after actual restart; archival still hides the record after a second restart | API PASS. Real-document rendering/download UI and manual workflow pending |
| #53 Validation/access | Exact 5 MiB PDF accepted; 5 MiB + 1 byte rejected; unsupported/missing uploads rejected; invalid/oversize replacement preserved old pointer and bytes; other accounts cannot list/download/replace/delete | API PASS. Manual error presentation and QA pending |
| Application-dependent extension | Submitted through #83; merged #78 authorizes the posting recruiter to retrieve the original exact bytes after replacement/removal, while strangers and unsubmitted replacements are denied. The real process-restart test verifies that this access and original application reference survive restart | API PASS on integrated #78 base. Browser workflow still pending |

Source at the tested code revision:

- [profile-resume-process.test.ts](https://github.com/madmalli05/SOEN341-Randoms/blob/81ca579118b9e7dbbed75f32a21dd68cb905d37e/server/test/profile-resume-process.test.ts): real child processes, two shutdown/restart cycles, fresh sessions and PostgreSQL/file recovery.
- [profile-resume.test.ts](https://github.com/madmalli05/SOEN341-Randoms/blob/81ca579118b9e7dbbed75f32a21dd68cb905d37e/server/test/profile-resume.test.ts) and [resume-upload-limits.test.ts](https://github.com/madmalli05/SOEN341-Randoms/blob/81ca579118b9e7dbbed75f32a21dd68cb905d37e/server/test/resume-upload-limits.test.ts): existing lifecycle, byte preservation, ownership and size/type checks plus strengthened profile isolation.

Fixtures test the existing MIME/size contract and byte retention. They are not fully formed document fixtures and do not prove a PDF viewer or Word can render them. No content-signature scanning is claimed.

## Browser and completion gates

The dev server started successfully in the execution environment, but both the connected Chrome browser and the cloud browser received `ERR_CONNECTION_REFUSED` at `http://localhost:5173` because they could not reach that server. No browser screenshots or visual pass are claimed. PR #80's stylesheet was inspected and preserved byte-for-byte, including the full-row wrapping resume actions; source inspection is not a visual check.

David or a teammate should use a reachable app with real synthetic PDF/DOCX documents to verify desktop/mobile layout, save/reload, upload errors, PDF viewing, DOCX downloading, replacement/version history and removal. On merged #78, click the original submitted resume as its posting's recruiter and verify denial for unrelated accounts. Record screenshots, tested SHA and actual outcomes in #50-#53/#44.

Require peer review, successful required CI, merge by another teammate, remaining browser acceptance and QA sign-off before closing #39. Human hours and human review/reflection have not been supplied. No Project-card mutation is claimed.
