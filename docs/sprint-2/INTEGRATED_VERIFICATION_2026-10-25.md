# Integrated verification - Tudor, October 25, 2026

Scope: #45/#38, final navigation/integration and review support for QA #44/#86. Application revision: main `da0257ce7f8140f757646dad25e04675e8b0fcdb`. Times/dates in this record use America/Toronto; GitHub may show October 26 UTC for late October 25 merges. No member PR was merged by this session.

## Verified merge state

GitHub confirms #79 (original shared shell), #81 (foundation), #82 (jobs UI), #83 (applications), #78 (recruiter integration), #84 (restart checks), #85 (Jobs-to-Apply) and #76 (plan) merged. #77/#80 also merged. QA #86 is open at reviewed head `6fb704b3048d8ba8d951f02bbff3690ba9c6ab9a`. Main CI passed: https://github.com/madmalli05/SOEN341-Randoms/actions/runs/40258526497/job/121365547203 . Merge state alone does not establish every task's definition of done.

## Reproducible environment and commands

Windows, Node/npm bundled runtime; PostgreSQL 17.6 from an isolated embedded-postgres npm runtime (not Docker). New local `careerconnect_demo` and `careerconnect_test` databases on loopback port 55432; no existing team database or account files were reset. The private test URL ends in `_test`; its guard is preserved. API port 3101; Vite localhost:5173 with a local-only proxy override pointing to 3101. These local settings and synthetic credentials are ignored and not committed.

Executed: `npm ci`, `npm run db:generate`, `npm run db:deploy --workspace server`, seed through `node --env-file=.env --import tsx server/prisma/seed.ts`, `npm test`, `npm run build`. Main: **8 server suites / 54 tests and 7 client suites / 39 tests passed; both builds passed.** See saved command output in `evidence/oct25-main-tests.txt` and `oct25-main-build.txt`.

For review only, copied David's `server/test/acceptance-sprint2.test.ts` from #86 into the local checkout and ran its **18 cases against main: all passed**. Separately tested #86's environment-loader change by running those cases directly through Jest without preloading `.env`: **18 passed**. Restored main's env file. Neither David's test file nor his environment change is published as Tudor's work. This is additional review evidence, not a claim that #86 has merged or its final report/records are complete.

## Browser execution on the real integrated app

Used the Codex in-app browser and synthetic seeded `jobseeker@example.com` / `recruiter@example.com` accounts. PDF fixtures contain only synthetic acceptance text.

| Check | Expected and observed result | Outcome |
|---|---|---|
| Candidate login/navigation | Real profile, Jobs and Applications pages mount; no missing-page placeholders. | PASS |
| Profile save/recovery | Changed headline, saved successfully, logged out/in; later stopped/restarted the actual API process and refreshed. Saved headline and session persisted. | PASS |
| Resume upload/replace/remove | Uploaded synthetic v1 PDF; replaced with v2 under same resume; UI showed two saved versions; removed library copy successfully. | PASS |
| Combined job search/details | TypeScript + Montreal + Software returned one matching active job with complete details. | PASS |
| Jobs-to-Apply handoff (QA M5/#60) | Apply opened the actual form with Junior TypeScript Developer preselected. Owned resume selection/submission returned confirmation and application ID; candidate list showed Applied. | PASS |
| Duplicate UI prevention | Applied job became disabled and labeled applied in the form. Invalid/duplicate API cases are covered by the separately run acceptance tests. | PASS (UI state + API evidence) |
| Recruiter role navigation | Seeded recruiter saw recruiter dashboard only, real posting list and applicant counts. | PASS |
| Applicant review (QA M6/#68) | Posting owner saw Synthetic Job Seeker and the original v1 submitted version even after candidate replaced/removed the library copy. | PASS |
| Five statuses/history (QA M7/#62) | Recruiter changed Under Review, Interview, Offered and Rejected; candidate login/list/history displayed Applied and all four changes. | PASS |
| Posting lifecycle | Created a synthetic owned role, edited its title and closed it; UI confirmed each operation. | PASS |
| Actual process restart / retained submitted bytes | Restarted API, fresh recruiter login; original submitted PDF response matched the v1 fixture byte-for-byte; Rejected and five history entries remained. | PASS (HTTP plus browser recovery) |
| Inline PDF visual viewing | Clicked candidate View PDF, but this in-app browser did not expose an inline viewer/new tab. No visual-viewer success claimed. PDF MIME/bytes and owner inline header have automated coverage; recruiter download is intentionally attachment. | VISUAL CHECK REMAINS |

Recorded synthetic application ID: `a8261e96-a9fc-442e-8691-ca18d301cbc8`; resume `080d9954-216c-4c5d-8d91-52a62067cb8f`, original version `12415e5a-0fd2-49b9-92c1-872b917d36bc`. Retained PDF SHA-256: `cf408bf7a0304d2929fe490e5da083ab92a2a7958265387200dc064ab5656f62`. Saved HTTP evidence: `evidence/oct25-retained-bytes.txt`. Synthetic IDs establish this execution, not user data.

Screenshots: `evidence/integrated-application.png`, `integrated-recruiter.png`, `integrated-status-history.png`.

## Acceptance and review boundaries

The previously blocked M5-M7 browser flow in #86 is now verified on main after merged #85. These results supplement David's earlier report; they do not rewrite his execution history. All 18 active acceptance issues remain open pending their complete run-record/review requirements; the 12 future specs remain open, NOT RUN and without a milestone. No blanket completion or teammate approval is inferred.

Review findings for #86: API cases pass and the env-loader fallback passes the direct-Jest check. Its PR body still says acceptance/manual work is forthcoming, while its added report records 18 API cases and seven browser checks; it also still lists #85 as unmerged. Refresh those records for current main, finish the remaining visual PDF/demo record, add David's promised personal AI/contribution evidence, and reconcile the branch before approval/merge. Leave #44 open. A review comment documents this without claiming human approval or merging the PR.

## Remaining human/external records

Tudor previously reported approximately 2 hours for October 22; no October 25 human hours or personal reflection supplied. Do not add agent time. Seven-member numeric availability and missing member contribution records still require owners. No new Discord discussion or live meeting was supplied, so no new minutes are invented. The source-based Discord minutes remain the record. Confirm Moodle/TA submission time; preserve existing milestone 1 due value.
