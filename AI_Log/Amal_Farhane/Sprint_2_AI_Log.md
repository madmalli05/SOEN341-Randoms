# Sprint 2 AI usage — Amal Farhane

Task: #41, job listings, filters and details UI. Date: October 24, 2026.
Tool: Codex. Responsible person: Amal Farhane (assigned owner; human review pending).
This entry records only the current session. It does not reconstruct earlier chats.

## Complete implementation prompt

In this existing CareerConnect project chathttps://chatgpt.com/share/6adc418d-6a20-83e9-ba31-9fe4f91c3b39, finish my assigned Sprint 2 work in https://github.com/madmalli05/SOEN341-Randoms — issue #41, “Sprint 2 — Amal: job listings, filters and job details UI.” Inspect the current app, issue #41, tracker #38, PR #76 plan/API contract, and existing UI conventions first. Don’t duplicate pages or edit Tudor’s App.tsx/navigation; export a JobsPage from my assigned jobs feature area as the plan specifies.

Implement the job listing, keyword/location/category filters, job details, loading/empty/error states, and apply entry point that passes the selected job ID to Soudabeh’s application flow. Add meaningful component or integration tests and relevant docs. Use the agreed API contract; if code/API differs, make the smallest compatible change and document it rather than waiting for a teammate. Work on a branch and open a PR linked to #41; do not merge your own PR. Request review from Maliheh.

Report only actual files, time, and test results. Update my own issue/board card truthfully. Don’t mark Done or close until reviewed, merged, and accepted. Make no fabricated contribution/AI logs; create my genuine AI log/PDF only from this chat if repo templates require it.

The existing milestone is “Sprint 2 — Core Features & Deliverables” (due Oct 26, 2026); don’t create another. If you can’t update GitHub: open #41 → right sidebar “Milestone” → select it only if missing. Then open https://github.com/users/madmalli05/projects/1, add/find SOEN341-Randoms #41, and set the card status only to match actual progress. Return PR, files, commands/results, status, and blockers.

## Relevant AI response and suggested content

Codex inspected current main, fetched PR #76's Git ref and compared the plan/API contract with the existing server jobs router/repository and client feature loader. It implemented the feature in client/src/features/jobs, including server-backed filters/pagination, independently fetched details, loading/error/empty states, cancellation and an optional application callback plus cancellable event bridge. It added seven synthetic-fixture component/integration tests and the handoff document. It did not change App.tsx/navigation.

GitHub API access was Forbidden and the shared-chat URL could not be read. These limitations were reported rather than inventing issue state or earlier conversation details. No applications client currently exists; the fallback explicitly reports an unavailable application flow.

## Validation

`npm run test --workspace client`: 4 suites, 18 tests passed, including all 7 jobs tests. `npm run build --workspace client`: TypeScript and Vite passed. Compared response fields and query parameters against server/src/routes/jobs.ts, server/src/repositories/jobs.ts and PR #76 API_CONTRACT.md. Tests exercise callbacks/events with the actual selected ID, pagination, errors/retries and stale detail suppression. No live application submission or human acceptance claimed.

## Decision and reflection

AI output proposed for review; human acceptance pending. The API needs no backend change. The callback/event bridge is an additive proposal because no handoff interface was specified. The limitation must remain visible until Soudabeh's flow is integrated. No personal reflection, human work hours or teammate approval has been invented.

Related files: client/src/features/jobs/* and docs/sprint-2/AMAL_JOBS_HANDOFF.md. Related issue: https://github.com/madmalli05/SOEN341-Randoms/issues/41. PR publication outcome is reported in the final chat response.

Additional environment validation: Vite served app HTML and the jobs source module. Prisma generation failed at its verified engine checksum download (403); no checksum bypass was used, and full database acceptance is not claimed. The generated local database configuration is ignored and is not included in this log.

Server TypeScript build passed separately. Initial server tests stopped before Jest with ECONNREFUSED to the test database while the Docker image was downloading. This was not reported as a passed suite.

Final retry: PostgreSQL became healthy. The next run prepared its schema but Jest had 5 failed suites / 0 tests because TEST_DATABASE_URL was not exported to that process. Codex exported the ignored local .env settings in the parent shell, then reran server tests: 5 suites / 34 tests passed (6.792 s). Focused JobsPage rerun: 7 tests passed (1.225 s). These supersede the setup failures for server test readiness, but not the unresolved Prisma engine-download restriction or missing application UI.
