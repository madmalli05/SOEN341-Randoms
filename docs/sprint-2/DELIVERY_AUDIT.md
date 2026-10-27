# Sprint 2 delivery audit and board instructions

## Current delivery status — October 26, 2026

This section supersedes the dated October 25/22 snapshots below. Main `0e15d322f36973eb123affd106dcb2b40d21c159` includes merged planning #76, all owner feature PRs #77/#78/#79/#80/#81/#82/#83/#84/#85 and final QA #86. No conflict remains to resolve on merged #79/#76. Continue the existing open follow-up #87, update it with current main, and retain David's review request.

David's [final acceptance](ACCEPTANCE_RESULTS.md) records 72 server/39 client tests, both builds, nine browser passes and M7 partial; [Tudor's complementary run](INTEGRATED_VERIFICATION_2026-10-25.md) covers all five statuses and restart retention. David's Chrome PDF visual check resolves the team-wide PDF-view uncertainty, while Tudor's historical in-app viewer limitation remains accurately recorded. Current main's application source is unchanged from Tudor's tested `da0257ce`; authentication, server roles, layout and real owner exports are preserved.

All seven Sprint 2 AI Markdown/PDF pairs are present. David's contribution record is also merged. Actual hours: Tudor approximately 2 total earlier hours; David approximately 3–4 total. Other hours/availability remain unconfirmed; standalone Amal/Soudabeh contribution records were not located. Only Tudor's personal records are edited here. Full owner actions, board/manual steps and submission limitations: [DELIVERY_CHECKLIST](DELIVERY_CHECKLIST.md).

Issues #39/#40/#45 remain open; #41–44 are closed. #45 remains In Progress pending #87 review, records and submission. Twelve deferred specifications #58–59/#64–67/#70–75 remain open, future-sprint/NOT RUN, without milestone; the existing milestone is preserved. Project changes are user-confirmed historically, not independently read/edited here.

Tudor confirms the due date is Monday, October 26 (today). Exact Moodle/TA cutoff time and submission procedure remain unconfirmed. Discord minutes document asynchronous coordination, not a fabricated live meeting. Dependency advisories remain documented risks.


## Historical delivery snapshot - October 25, 2026

Main `da0257ce7f8140f757646dad25e04675e8b0fcdb` contains merged #79/#81/#82/#83/#78/#84/#85/#76, plus #77/#80. Core owner pages and real roles now work. Main CI passed; fresh local validation passed 54 server/39 client tests and both builds, plus 18 independently run QA API cases. Browser results and exact limitations: [integrated verification](INTEGRATED_VERIFICATION_2026-10-25.md).

| Task | Current evidence / issue state | Tracking recommendation |
|---|---|---|
| #39 Ahmad | #77/#84 merged; issue open for visual browser acceptance. Upload/replace/remove, restart and submitted bytes verified here; inline viewer remains. | In Progress |
| #40 Haroune | #81 merged, PostgreSQL/roles/jobs active and tested; issue still open with stale Todo body; definition-of-done/record review outstanding. | In Progress; do not infer Done from merge alone |
| #41 Amal | #82/#85 merged; issue closed. Jobs filtering/details/Apply preselection now browser-verified. | Issue closed; verify records/acceptance evidence before asserting full completion |
| #42 Soudabeh | #83 merged; issue closed. Submission/five statuses/history now browser-verified. | Issue closed; same final evidence caveat |
| #43 Maliheh | #78 merged; issue closed. Recruiter applicant/status and posting lifecycle verified. | Issue closed; personal time/review/evidence gaps remain in task record |
| #44 David | QA #86 open; API cases independently pass; report/body and personal records need refresh. | In Progress |
| #45 Tudor | #79 merged; follow-up evidence/report/handoff PR prepared from current main. | In Progress pending follow-up review and external records |

Do not edit or reconstruct teammates' personal AI logs. Main has Sprint 2 AI Markdown/PDF for Ahmad, Haroune, Amal, Soudabeh, Maliheh and Tudor; David's is promised in open #86 but absent from main at this snapshot. Standalone Sprint 2 contribution files are present for Ahmad, Haroune, Maliheh and Tudor; Amal/Soudabeh/David still need their contribution/time evidence located or supplied. File presence is not verification of every logged claim. Tudor's existing approximate 2-hour report remains; no additional hours invented.

Milestone cleanup reverified: #58-59/#64-67/#70-75 all open, future-sprint/NOT RUN, no milestone. Preserve milestone 1 and its due value. October 22 board edits were confirmed by Tudor; current board statuses cannot be read/changed by this connector. If still Todo, set #40/#44 to In Progress based on merged foundation/open QA; keep #39/#45 In Progress. Confirm the actual board before claiming changes. Closed #41-43 should be reconciled with final evidence rather than blindly reopening/closing tasks.

The one-page SUMMARY_REPORT is now an October 25 submission-status summary, with delivered features and explicit remaining QA/record gaps. The existing Discord minutes document the actual asynchronous discussion; no new meeting, approval or deadline change is invented.

## Historical October 22 audit and procedure

Verified on 2026-10-22 using main `6d85c9a`, issues #1-78, open PRs #76/#78, #77 review/merge evidence and GitHub Actions. This is a dated evidence snapshot; no board state is asserted.

## Seven assigned work packages

Points and checkpoints are existing proposals, not hours or new commitments. Todo means the published task still says Todo and no owned delivery PR was found; it does not prove the member has done no local work.

| Task | Correct owner | Recommended Status | Priority / points | Existing proposed target | Evidence / blocker |
|---|---|---|---|---|---|
| #39 | madmalli05 | In Progress | High / 8 | Oct 18 | #77 merged Oct 22; Maliheh approved. Local durable file adapter exists; PostgreSQL/application integration and integrated acceptance remain. Issue body still has stale pre-merge text. |
| #40 | Haroune213 | Todo | Highest / 8 | Oct 12 foundation, Oct 16 jobs | No published foundation PR or Prisma files in main/inspected branches. Actual progress/availability unconfirmed. |
| #41 | Magnolias-ui | Todo | High / 5 | Oct 18 | No published JobsPage in main or matching delivery PR; actual local work unconfirmed. |
| #42 | soudabehzt | Todo | High / 8 | Oct 18 | No owned application delivery PR; reconcile overlap with #78. |
| #43 | MalihehSharafi | In Progress | High / 5 | Oct 18 starter | #78 open, CI green; Magnolias-ui requested. Not merged or completed. |
| #44 | DaveUngu | Todo | High / 5 | Oct 22 verification, Oct 25 rehearsal | No Sprint 2 QA PR published at snapshot. Baseline CI passes, but full integrated acceptance is outstanding. |
| #45 | tudormafteuta | In Progress | High / 5 | Oct 12 scaffold, Oct 25 records | This integration branch and audit; full feature integration, board access and final records remain. |

All seven issues already have the expected assignees and milestone 1. Do not replace Tudor's GitHub username with the Discord handle tudor3808. No task meets every stated completion criterion in the inspected evidence, so none is recommended Done.

### Actions completed after the initial snapshot

Opened integration PR #79 and requested David's review; also requested David on #76. Updated #38/#45 with the evidence and In Progress state, corrected #39's stale pre-merge context, and updated #43 from Todo to In Progress using open #78 evidence. Added existing milestone 1 to both PR #78 and #79. Added NOT RUN labels to all twelve deferred specs without closing them. These issue/PR metadata changes do not change Project cards. No member PR was merged and no deferred milestone was removed.

## Milestone audit and exact remaining clicks

Existing milestone 1 is **Sprint 2 - Core Features & Deliverables** (GitHub title uses an en dash) with `due_on: 2026-10-26T00:00:00Z`. Keep this exact existing value; no new milestone was created or deadline changed. The Sprint 2 PDF itself does not state a submission date; confirm Moodle/TA instructions separately.

At snapshot, 46 open issues/PRs are assigned to milestone 1. Twelve are deferred future specifications: **#58, #59, #64, #65, #66, #67, #70, #71, #72, #73, #74, #75**. Their bodies say NOT RUN and all remain open. This session additively applies NOT RUN alongside existing acceptance-test/future-sprint labels; it does not claim test execution.

The connected tools can set a milestone but cannot clear one. The browser fallback is signed out and shows a private-board 404. No milestone removal or Project mutation is claimed. Complete these actions while signed into an authorized GitHub account:

1. Open each of the twelve deferred issues above at `https://github.com/madmalli05/SOEN341-Randoms/issues/NUMBER`.
2. Right sidebar **Milestone** -> **No milestone**. Preserve Open, future-sprint, NOT RUN and acceptance-test. Repeat for all twelve.
3. The remaining expected milestone set is #3-6, #8-9, #12, #38-57, #60-63, #68-69 and planning PR #76 (34 items at this snapshot). #1/#2 are completed Sprint 1 stories; their Sprint 2 regression tests #46-49 belong here. Do not add deferred stories #7/#10/#11/#13-15 or Sprint 1 cleanup tasks.
4. If any actual Sprint 2 deliverable from that set is missing: open issue -> sidebar **Milestone** -> **Sprint 2 — Core Features & Deliverables**. Add this integration PR to milestone 1 too. #78 is a Sprint 2 starter PR and should be included while under review.

## Exact Project steps

1. Open https://github.com/users/madmalli05/projects/1 while signed into your authorized account.
2. Find each task #39-45. If absent, **Add item** -> search `SOEN341-Randoms#45` (substitute each number) -> select the existing issue; do not create duplicate draft cards.
3. Open the Status field or move the card to Todo / In Progress according to the table. Keep every unfinished task out of Done.
4. Check Assignees against the table. Copy existing proposed priority, points and target dates into the board's corresponding fields where available. Record their proposed nature; do not create capacity or hours. If an expected field is absent, note that for the coordinator rather than pretending it exists.
5. Add current Sprint 2 stories #3-6/#8-9/#12 and acceptance issues #46-57/#60-63/#68-69 if absent. Use actual run evidence for status; issue creation, a label or passing unit tests alone do not establish acceptance completion.
6. Keep deferred stories/specifications in the backlog with future-sprint and NOT RUN; leave them open and out of Sprint 2 delivery views. Clear their milestone as above.
7. Attach #38/#45 and integration PR evidence to the relevant cards. Record actual board changes only after verifying them on screen.

## Evidence and disclosure audit

Main CI at `6d85c9a` passed: https://github.com/madmalli05/SOEN341-Randoms/actions/runs/39770533752 . #78 CI passed on `dda461b`: https://github.com/madmalli05/SOEN341-Randoms/actions/runs/39776856892 . Passing CI does not demonstrate PostgreSQL or the entire candidate flow.

| Member | Sprint 2 contribution log / AI evidence located | Remaining record gap |
|---|---|---|
| Ahmad | Main: `AI_Log/Ahmad_Malli/Sprint_2_AI_Log.md` and PDF; implementation evidence in #39/#77 | No separate Sprint 2 personal contribution/time log found in main; confirm actual hours and final integration evidence. |
| Haroune | No Sprint 2 personal log/PDF found in inspected main/open delivery PRs | Actual contribution, hours, AI source/PDF and capacity needed. |
| Amal | No Sprint 2 personal log/PDF found in inspected main/open delivery PRs | Same; Sprint 1 evidence is not Sprint 2 evidence. |
| Soudabeh | No Sprint 2 personal log/PDF found in inspected main/open delivery PRs | Same. |
| Maliheh | #78: `docs/contributions/Maliheh_Sharafi_Sprint2.md`, `AI_Log/Maliheh_Sharafi/Sprint_2_AI_Log.md` | In open PR; no matching Sprint 2 PDF among its changed files. Validate her recorded time/AI evidence rather than adopting it as Tudor's. |
| David | No Sprint 2 personal log/PDF or QA PR found at snapshot | Actual QA results, time, AI source/PDF and demo evidence needed. |
| Tudor | This branch: `docs/contributions/Tudor_Mafteuta_Sprint2.md`, personal AI Markdown/PDF | Subsequently reported approximately 2 hours total for doing the work and understanding it; no per-activity breakdown. Teammate review and personal reflection still pending. |

### Subsequent manual cleanup verification

Live issue inspection confirmed all twelve deferred specifications #58-59/#64-67/#70-75 now have no milestone, remain open and retain acceptance-test/future-sprint/NOT RUN labels. #39-45 retain the expected Sprint 2 milestone and assignees. Tudor confirmed completing the #39-45 Project status updates; those board statuses are user-confirmed, not independently read by the connector. The earlier click instructions are retained as the historical procedure and do not mean these cleanup actions are still unperformed.

No synchronous Sprint 2 meeting record was found in the inspected main. The first supplied Discord export was September-only. A later Sprint 2 export now supports the October 8 task-allocation block and an asynchronous coordination record: `docs/meetings/SPRINT_2_DISCORD_COORDINATION.md`. It confirms Ahmad's specific delegation allowing Maliheh to review/merge #77 after checks passed. This explains the already-verified GitHub approval/merge; it does not authorize additional merges.

At Tudor's request, the source is also organized as minutes in `docs/meetings/SPRINT_2_DISCORD_MINUTES.md`, covering the template's agenda, participation evidence, AI discussion, decisions, actions and risks. The minutes document asynchronous discussion; no synchronous attendance or missing calendar dates are invented.

David and Haroune supplied qualitative plans (a free day/possible next-day continuation, and a midterm/next-day intention). No numeric capacity or actual hours are supplied; other members' availability remains unknown. Later source timestamps say "Hier" and cannot be assigned exact dates from this export. See `docs/meetings/SPRINT_2_RECORD_STATUS.md`. No synchronous meeting, additional completion, new approval or Moodle submission is claimed.
