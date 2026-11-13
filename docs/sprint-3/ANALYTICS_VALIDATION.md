# #96 / US-10 author/agent execution evidence

Base: `cf87131ce2bdc671a1cd5bf466b51bde7fa72325` (fetched main). Tested implementation: `96adb7297501cfc2fcfd50095d5ccfeb82a51db1`. Subsequent handoff changes are documentation/evidence only; final PR head identifies the complete deliverable. This is author/agent execution, not independent QA or merged-main acceptance.

Environment: macOS 26.6.2, Node 24.21.0, npm 11.19.0, existing PostgreSQL 17 containers, Vite 7.3.6 production build, Codex in-app browser (engine/version unavailable).

| Check | Actual result |
|---|---|
| `npm run test --workspace server` | PASS: 10 suites / 80 tests; includes 8 analytics authorization/isolation/aggregation/date/filter/pagination cases; isolated `careerconnect_test`. |
| `npm run test --workspace client` | PASS: 8 suites / 46 tests; includes 6 analytics component cases and candidate/recruiter navigation checks. |
| `npm run build` | PASS: server TypeScript; client TypeScript and Vite production build with lazy Analytics chunk. |
| Real API/DB browser | Default 30d total 30, six each status. Clear/all time total 43, counts 9/9/9/8/8, monthly timeline. Page 2 retained aggregate 43. Interview filter total 9 with other counts zero. Status event expanded. Other-account fixture title absent. |
| Account transition | Logout/login to empty candidate displayed zero total/all five zero statuses; no prior account history. Recruiter had no Analytics navigation. |
| Error/recovery/stale | External temporary harness injected HTTP 503: visible error, Retry restored 43. Five-second delay: loading visible, newer Offered-filter total 8 remained after old request completed. Component test independently resolves obsolete response after a newer one. |
| Responsive | Browser 1280x900: two panel columns; 375x812: one column. DOM measurements showed no document-level horizontal overflow at either width. Mobile status filtering worked. Timeline is focusable/scrollable with native table semantics. No independent screen-reader audit claimed. |
| Cleanup | Disposable synthetic users, applications, status events, jobs and resume records removed; temporary API/preview servers stopped. Existing development records unchanged. No credentials or real resume data in evidence. |

Screenshots show visible states only; interaction and timing observations above come from executed browser checks. The local preview used 5174, separate actual API on 3011 and proxy Origin 5173 (existing permitted origin); application security policy unchanged.

![Desktop analytics](evidence/analytics-desktop.png)

![Mobile analytics](evidence/analytics-mobile.png)

![Recoverable API error](evidence/analytics-error.png)

![Empty account](evidence/analytics-empty.png)

Known limits: no production load test for extremely long all-time histories; no independent accessibility audit. Initial offset timestamp fixtures/query semantics were corrected and retested; initial external fixture setup SQL error was corrected before browser execution. No failure is silently counted as a pass. #96 stays open pending review/merge/acceptance.
