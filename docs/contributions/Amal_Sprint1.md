# Amal - Sprint 1 contribution record

This record distinguishes Amal's supplied prior manual work from the assistant-executed continuation authorized in this session. Prepared on 2026-09-27 America/Toronto (2026-09-28 UTC). Hours and the date of the earlier manual tests were not supplied and are not estimated.

## Previously completed personally by Amal

On macOS, Node v24.21.0 and npm 11.19.0, at SHA `6db0f6a6c3dff1630b44e17c4d3431d869bc1762`, Amal verified npm install and npm run dev, profile save, required-field validation, PDF upload, DOCX upload and resume deletion. This is user-supplied verified evidence; no screenshots or raw logs were supplied. The assistant did not claim to repeat those manual tests.

## Actual AI-assisted continuation

- Inspected current main, repository instructions/setup guidance and issues #1-4.
- Restored a fresh shallow checkout through the authorized GitHub connector after terminal cloning lacked credentials. Verified original commit `0f5f813a0f2d4447deedaf1c511ef5c595a01a9d`, root tree and all file blob hashes. Compared it to Amal's earlier SHA: application source/dependency files are unchanged.
- Executed installation, six existing regression tests, and both production builds successfully in Linux/Node v24.19.0/npm 11.9.0.
- Recorded dev startup's tsx IPC EPERM and browser localhost ERR_BLOCKED_BY_CLIENT honestly. Executed the compiled application and ten additional HTTP/API checks successfully, including negative inputs, upload boundary sizes, metadata listing and actual server restart/reset. A repeat GET check is explicitly not browser reload evidence.
- Produced [acceptance report](../sprint-1/AMAL_MANUAL_ACCEPTANCE.md), [AI log](../../AI_Log/Amal/Sprint_1_AI_Log.md), [matching PDF](../../AI_Log/Amal/Sprint_1_AI_Log.pdf), and [reproducible evidence](../../AI_Log/Amal/evidence/).
- Filed [issue #31](https://github.com/madmalli05/SOEN341-Randoms/issues/31) for the confirmed Node prerequisite documentation mismatch after checking open/closed issues. This is a static documentation/package-metadata finding; no unsupported-Node execution is claimed.
- Published focused branch `docs/issue-4-amal-acceptance`, based on the tested main SHA, and opened [draft PR #33](https://github.com/madmalli05/SOEN341-Randoms/pull/33). Its initial evidence commit is `4a95229c7a942a5967fad495ae5b465f0a33d2d3`; this publication link is a follow-up documentation update. PR creation was confirmed on 2026-09-28 UTC; it remains unmerged and unapproved.

## Scope and remaining checks

Related stories: [#3 profile](https://github.com/madmalli05/SOEN341-Randoms/issues/3), [#4 resumes](https://github.com/madmalli05/SOEN341-Randoms/issues/4). [#1 registration](https://github.com/madmalli05/SOEN341-Randoms/issues/1) and [#2 login/logout](https://github.com/madmalli05/SOEN341-Randoms/issues/2) are unavailable in the inspected snapshot; no tests or implementation claimed for them.

New browser checks were not executed: resume list presentation, unsupported/oversized-file feedback, browser reload retention, UI after server restart, and visible whitespace/length-validation feedback. API evidence does not close those gaps. No application-code change, README edit, shared planning edit, feature implementation, merge, self-approval, teammate message, review approval, invented hours or final Moodle package is claimed.

The contribution is independent acceptance/setup evidence and transparent AI disclosure. Amal remains responsible for reviewing the authored documents; human/peer acceptance is pending.
