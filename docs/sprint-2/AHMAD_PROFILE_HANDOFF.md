# Ahmad profile/resume integration handoff - October 25, 2026

Related task #39. Current main at rebase time: `ff5ecefb56532540fb5788a2769dec21a0664b6c`, including PRs #77/#80/#81/#79/#82/#83/#78. Maliheh's #78 is merged. Follow-up #84 retains only the distinct process-restart and Jest environment fixes; duplicate recruiter access code was removed.

## Soudabeh (#42 / merged #83)

Application submission already persists `resumeVersionId` and metadata survives replacement/removal. Keep using owner/library-only `getVersion` to validate submissions. Maliheh's merged #78 supplies the recruiter content authorization at the existing route; no application schema/response changes are required. Its recruiter integration tests and Ahmad's new process-restart test cover retained versions.

## Maliheh (#43 / merged PR #78)

Use the submitted `application.resume.resumeId` and `application.resume.versionId`, never the candidate library's current version, to build:

`/api/resumes/<resumeId>/versions/<versionId>/content`

Recruiter downloads use this endpoint (the candidate can append `?view=1` to view their PDF inline). A recruiter request needs the logged-in recruiter's session, current recruiter role, ownership of the posting, and an application linking that exact version. The API remains usable after library removal and returns 404 for unrelated accounts and unsubmitted replacements; unauthenticated requests return 401. The owner's active-library access is unchanged. Merged #78 consumes this endpoint in the recruiter workflow. The API behavior is integration-tested; full manual browser QA remains outstanding.

## Tudor (#45) and planning #76

Planning branch `docs/sprint-2-plan` was reconciled with current main at commit `16c1caee8837f75ca0ba04221c34a15d2a27271d`, preserving main's source files and adding the five planning documents. GitHub reported #76 mergeable afterward; it is still open, not merged. The contract now records merged application and recruiter routes; review its updated scope and estimates. David remains the requested planning reviewer. The old foundation handoff's statement that #76 already merged is historical and incorrect.

## David (#44)

Review follow-up #84 and the execution evidence in `AHMAD_PROFILE_ACCEPTANCE.md`; then repeat affected checks on its merged revision. Browser checks were blocked by localhost connection refusal. Verify desktop/mobile action alignment, profile save/reload, PDF viewing, DOCX download, replacement/version history, removal and the recruiter dashboard's submitted-version links. Do not close #39/#50-#53 based solely on passing automated tests.
