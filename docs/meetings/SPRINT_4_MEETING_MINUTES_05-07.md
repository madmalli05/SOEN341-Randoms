# Sprint 4 Meeting Minutes: Meetings 05 to 07


## Meeting 05: Sprint 4 planning and task allocation

**Date:** 26 November 2026  
**Time:** 16:30 to 17:15 (45 minutes)  
**Medium:** team video call  
**Meeting type:** Sprint planning  
**Facilitator:** Tudor Mafteuta  
**Recorder:** Maliheh Sharafi

### Attendance and time spent

| Member | Present | Time spent (hours) | Notes |
|---|---|---|---|
| Haroune Youcef | Yes | 1.0 | Owns recruiter profile and account isolation |
| Ahmad Malli | Yes | 2.0 | Owns AI job matching with the selected resume |
| Soudabeh Zabihi-Torbati | Yes | 1.0 | Owns application lifecycle and notification guarantees |
| Maliheh Sharafi | Yes | 1.0 | Owns recruiter dashboard and applicant review checks; recorder |
| David Ungureanu | Yes | 1.5 | Owns static analysis and CI |
| Amal Farhane | Yes | 1.0 | Owns job search and analytics checks |
| Tudor Mafteuta | Yes | 2.0 | Owns plan, traceability and demo script; facilitator |

Time spent includes the meeting and preparation for it.

### Agenda

1. Carry-over from Sprint 3 and open items
2. Assign the Sprint 4 packages
3. Agree how AI job matching changes and what it needs before main
4. Agree how progress is recorded

### Progress and discussion

- Sprint 3 closed with pull requests #98 to #104 merged to main. AI job matching (#98) and AI resume feedback (#105) are both on main.
- Each Sprint 4 package was given one owner, matching its GitHub issue where one exists: #108 Ahmad, #110 Haroune, #112 Soudabeh, #114 and #115 David, #116 Tudor. Maliheh and Amal own checks of the recruiter dashboard and of job search and analytics, without a separate issue.
- AI job matching will use the resume the user selects, not only the job description. The user sees the exact text that will be sent and must tick a consent box first. Tests use the mocked provider only.
- ESLint reports 35 findings in the repository, so no CI lint step is added yet. The findings are tracked in #114.
- Resume-based matching is a substantial change to a team-proposed feature and needs TA approval before it reaches main.

### AI usage reviewed

| Activity / PR | Output reviewed | Validation | Decision |
|---|---|---|---|
| AI job matching with the selected resume (#108) | Proposed change and consent preview | Mocked-provider tests planned; the live provider is not used by tests | Accepted for planning; TA approval required before main |

### Team-generated ideas

- None recorded in this meeting.

### Decisions

| ID | Decision | Reason |
|---|---|---|
| D-S4-1 | Each package has one owner, as listed in the attendance table. | One owner per package keeps work traceable. |
| D-S4-2 | Resume-based AI matching needs TA approval before merge to main. | It changes a team-proposed feature substantially. |
| D-S4-3 | Status comes only from merged pull requests and executed checks; anything not run is marked NOT RUN. | Stops unrun checks being reported as passed. |

### Action items

| Action | Owner | Deadline | Related issue |
|---|---|---|---|
| Open the AI matching pull request with the consent preview | Ahmad Malli | 26 Nov 2026 | #108 |
| Open the recruiter profile and account isolation pull request | Haroune Youcef | 26 Nov 2026 | #110 |
| Open the application lifecycle and notification pull request | Soudabeh Zabihi-Torbati | 26 Nov 2026 | #112 |
| Run ESLint, record the findings and open the static analysis pull request | David Ungureanu | 26 Nov 2026 | #114, #115 |
| Write the Sprint 4 plan and traceability table | Tudor Mafteuta | 26 Nov 2026 | #116 |

### Risks and blockers

- ESLint is not yet clean (35 findings), so CI cannot enforce it.
- No TA approval for resume-based matching is on record.

### Next meeting

26 November 2026, evening, to review the package pull requests.

---

## Meeting 06: Revert to the Sprint 3 state and plan the re-landing

**Date:** 26 November 2026  
**Time:** 20:00 to 20:40 (40 minutes)  
**Medium:** team video call  
**Meeting type:** Lab review / integration  
**Facilitator:** Ahmad Malli  
**Recorder:** Amal Farhane

### Attendance and time spent

| Member | Present | Time spent (hours) | Notes |
|---|---|---|---|
| Haroune Youcef | Yes | 0.75 | |
| Ahmad Malli | Yes | 2.5 | Facilitator; reported the revert |
| Soudabeh Zabihi-Torbati | Yes | 1.0 | |
| Maliheh Sharafi | Yes | 0.75 | |
| David Ungureanu | Yes | 0.75 | |
| Amal Farhane | Yes | 1.0 | Recorder |
| Tudor Mafteuta | Yes | 1.0 | |

Time spent includes the meeting and preparation for it.

### Agenda

1. State of main after the first Sprint 4 merges
2. Revert and re-landing plan
3. Who implements which package
4. Rules for records and pull requests

### Progress and discussion

- Pull requests #109, #111, #113, #115, #117 and #118 were merged to main earlier on 26 November without independent teammate reviews.
- Main was reverted to the Sprint 3 state, commit 1f5e9d9, in pull request #120 at 18:50. All Sprint 4 work stays on `integration/sprint4`.
- A timestamp defect was fixed in pull request #122: timestamps are now read and written as UTC regardless of the database time zone.
- Packages return as one pull request per member into `integration/sprint4`, in three waves. Wave 1: AI matching quality (Ahmad), the recruiter profile form and seed fix, notification contract and ownership test (Soudabeh), search, analytics and Hooks lint fixes (Amal). Wave 2: recruiter regression tests (Maliheh) and static analysis to zero errors with a CI lint step (David), which must run on the merged tree. Wave 3: final plan, demo script and documentation (Tudor), then one pull request from `integration/sprint4` to main.
- Pull requests #121 (Ahmad), #123 (Amal) and #124 (Soudabeh) are open.
- Baseline on `integration/sprint4` at 06616ae: server 17 suites (182 tests), client 11 suites (76 tests), build passing.

### AI usage reviewed

| Activity / PR | Output reviewed | Validation | Decision |
|---|---|---|---|
| Sprint 4 package pull requests #109, #111, #113, #115, #117, #118 | Merged to main on 26 November | No independent teammate review before merge | Reverted by #120; resubmit per member |
| AI matching quality (#121) | Gap filter and names notice | 31 tests in `match-suggestions.test.ts`, 7 runs of that file alone; the full server run fails intermittently | Open; merge after review |

### Team-generated ideas

- None recorded in this meeting.

### Decisions

| ID | Decision | Reason |
|---|---|---|
| D-S4-4 | Revert main to 1f5e9d9 and bring Sprint 4 back through one pull request per member into `integration/sprint4`. | Each member's work must arrive under that member's name and be reviewed before it lands. |
| D-S4-5 | The recruiter profile package is Haroune's assignment, implemented by Ahmad, by agreement of the team and the TA. Records must say exactly that. | Agreed by the team and the TA. |
| D-S4-6 | Each member writes their own AI log and contribution record about their own work only. Nobody writes one for someone else. | Records must match who did the work. |
| D-S4-7 | Pull request titles keep the owner's name; commit messages and pull request descriptions carry no attribution lines. | Keeps authorship clear. |

### Action items

| Action | Owner | Deadline | Related issue |
|---|---|---|---|
| Merge AI matching quality and implement the recruiter profile package | Ahmad Malli | 27 Nov 2026 | #108, #110 |
| Open the search, analytics and Hooks lint pull request | Amal Farhane | 27 Nov 2026 | #96, #114 |
| Open the notification contract and ownership test pull request | Soudabeh Zabihi-Torbati | 27 Nov 2026 | #112 |
| Open the recruiter regression tests pull request | Maliheh Sharafi | 27 Nov 2026 | #94 |
| Take ESLint from its current findings to zero on the merged tree and add the CI lint step | David Ungureanu | 30 Nov 2026 | #114, #95 |
| Update the plan and demo script and write the repository map once waves 1 and 2 are merged | Tudor Mafteuta | 30 Nov 2026 | #116 |

### Risks and blockers

- The full server test run fails intermittently in test setup (a request returns 404 or 401, in a different file each run); the cause is not found.
- No TA approval for resume-based matching is on record.

### Next meeting

30 November 2026, to review the integration and the final pull request.

---

## Meeting 07: Sprint 4 review and final integration

**Date:** 30 November 2026  
**Time:** 19:20 to 19:48 (28 minutes)  
**Medium:** team video call  
**Meeting type:** Sprint review  
**Facilitator:** Tudor Mafteuta  
**Recorder:** Soudabeh Zabihi-Torbati

### Attendance and time spent

| Member | Present | Time spent (hours) | Notes |
|---|---|---|---|
| Haroune Youcef | Yes | 0.5 | |
| Ahmad Malli | Yes | 2.0 | Reported merge status |
| Soudabeh Zabihi-Torbati | Yes | 0.75 | Recorder |
| Maliheh Sharafi | Yes | 0.75 | |
| David Ungureanu | Yes | 1.5 | Reported lint and CI status |
| Amal Farhane | Yes | 0.75 | |
| Tudor Mafteuta | Yes | 2.0 | Facilitator |

Time spent includes the meeting and preparation for it.

### Agenda

1. Status of merged pull requests and tests
2. Final pull request from `integration/sprint4` to main
3. TA approval for resume-based matching
4. Remaining work and how it is tracked

### Progress and discussion

- Merged into `integration/sprint4`: #121 AI matching quality (Ahmad); #122 UTC timestamp fix; #123 search, analytics and Hooks lint fixes (Amal); #124 notification contract and ownership test (Soudabeh); #125 recruiter profile form and seed fix (Haroune's assignment, implemented by Ahmad); #126 recruiter regression tests (Maliheh); #127 static analysis and CI lint step (David); #128 final plan, demo script and repository docs (Tudor).
- ESLint went from 35 findings at planning to 29 errors before wave 2 and to 0 errors after #127, without editing `eslint.config.js`, without disable comments and without weakening tests. CI now runs `npm run lint`.
- #127 also added a test that recruiter API responses do not return the internal owner id.
- Test counts moved from server 17 suites (182 tests) and client 11 suites (76 tests) at the baseline to server 18 suites (189 tests) and client 13 suites (87 tests).
- Tudor's local shell could not run commands, so his documentation pull request relies on GitHub CI (run #148, passed).
- Tudor merged main into `integration/sprint4` to resolve the conflict with the #120 revert, keeping the Sprint 4 tree.
- Pull request #129 (`integration/sprint4` to main) is open. GitHub Actions run #150 on commit 13c12cc passed lint, Prisma generation, migrations, seed, schema drift check, server tests (18 suites, 189 tests), client tests (13 suites, 87 tests) and both builds. This is the first CI run on the combined code.
- No browser walkthrough has been done; David checked the recruiter dashboard by hand during #127. No independent peer review of #121 or the other feature pull requests has been done.
- The intermittent server test-setup failure and the `MatchSuggestions` late-reply client test failure have no confirmed cause.

### AI usage reviewed

| Activity / PR | Output reviewed | Validation | Decision |
|---|---|---|---|
| AI matching quality (#121) | Merged change to gap filtering and the names notice | 31 server tests in `match-suggestions.test.ts` and 5 client tests; mocked provider only | Merged; independent peer review still open |
| Final plan, demo script and repository docs (#128) | Documentation written with AI assistance | Commit hashes, issue numbers and test counts checked against GitHub and the merged pull request descriptions; CI passed | Merged |

### Team-generated ideas

- None recorded in this meeting.

### Decisions

| ID | Decision | Reason |
|---|---|---|
| D-S4-8 | Merge pull request #129 into main now. Ahmad decides. | All packages are merged and CI passed on the combined tree. |
| D-S4-9 | TA approval for resume-based matching is not on record. Record it as an open item; if the TA does not approve, revert the affected changes through a pull request. | The change will reach main before approval is obtained. |
| D-S4-10 | Track the remaining work as a Sprint 4 follow-up milestone with one issue per item, and close the Sprint 4 milestone with its items. | Keeps nothing marked done without evidence. |
| D-S4-11 | Correct the README Node requirement to 22.12 or newer through a pull request. | The resume PDF library needs Node 22 or newer. |

### Action items

| Action | Owner | Deadline | Related issue |
|---|---|---|---|
| Merge #129 into main | Ahmad Malli | 30 Nov 2026 | #129 |
| Open the Sprint 4 follow-up milestone with one issue per open item | Ahmad Malli | 30 Nov 2026 | #130 to #136 |
| Fix the README Node requirement | Ahmad Malli | 30 Nov 2026 | #135 |
| Record the TA decision on resume-based matching | Ahmad Malli | Date to be set | #134 |
| Write your own Sprint 4 AI log and contribution record, about your own work only | Each member | Date to be set | #130 |
| Do the browser walkthroughs with synthetic accounts | To be assigned | Date to be set | #132 |
| Do independent peer reviews, #121 first | To be assigned | Date to be set | #133 |
| Find the cause of the intermittent server test failure | To be assigned | Date to be set | #136 |

### Risks and blockers

- TA approval for resume-based matching is not on record.
- No browser walkthroughs and no independent peer reviews have been done.
- The intermittent server test failure and the flaky client test have no confirmed cause.
- Updates to the project board and milestone need someone with project access.
- Several members' Sprint 4 AI logs and contribution records are still missing, and one AI log is still titled "(Draft)".

### Next meeting

Date to be set by the team, to review the Sprint 4 follow-up items.

---

### Contributions by member

This list comes from the GitHub pull request and commit history for Sprint 4. It shows who opened and committed each pull request, not how the work was shared or how long it took.

| Member | Pull requests under their own account | What they contain |
|---|---|---|
| Ahmad Malli | #121, #122, #125, #120 | #121 AI matching quality: a whole-word gap filter and a names notice, with 3 new server tests and 1 new client test. #122 UTC timestamp fix in `database.ts`. #125 recruiter profile form and seed fix, implemented on Haroune's assignment, with 5 form tests and 2 navigation tests. #120 revert of main to 1f5e9d9. Also merged the wave pull requests into `integration/sprint4`, opened the Sprint 4 follow-up milestone and issues #130 to #136, and fixed the README Node requirement (#137). |
| Amal Farhane | #123 | Search, analytics and Hooks lint fixes: the six React Hooks findings fixed in `AnalyticsPage.tsx` and `JobsPage.tsx`; 4 new tests (hides old metrics while loading; drops a late reminder update after another job is selected; rejects an overlong category filter; hides expired active postings from listings and details); `APPLICATION_ANALYTICS.md` updated. |
| Soudabeh Zabihi-Torbati | #124 | Notification contract and ownership test: `NOTIFICATIONS.md` (+29 lines) and 1 new test, that one account marking all notices read leaves other accounts' notices unread. |
| Maliheh Sharafi | #126 | Recruiter regression tests: `RecruiterDashboard.states.test.tsx` (loading statuses, then the empty state); 2 lines added to `APPLICANT_REVIEW.md` (archiving a posting means closing it); her Sprint 4 AI log in Markdown and PDF. |
| David Ungureanu | #127 | ESLint from 29 errors to 0 without editing `eslint.config.js`; the `npm run lint` CI step; a test that recruiter API responses do not return the internal owner id; the five CommonJS config, mock and fixture files converted to ES modules or TypeScript; the static analysis report; his AI log and contribution record. |
| Tudor Mafteuta | #128, #129 | #128: the Sprint 4 plan and demo script updated, plus the repository map and the minutes status note (4 files). #129: the final pull request to main, the merge of main into `integration/sprint4` that resolved the conflict with the revert, and his AI log and contribution record. |
| Haroune Youcef | none | No Sprint 4 pull request under his account. The recruiter profile package (#125) is his assignment, implemented by Ahmad by agreement of the team and the TA. |

Pull requests #109, #111, #113, #115, #117 and #118 carried other members' names but were opened and committed from Ahmad's account. #120 reverted them, and each package came back under its owner's own account, except the recruiter profile package.

### Time spent across the three meetings

| Member | Meeting 05 (h) | Meeting 06 (h) | Meeting 07 (h) | Total (h) |
|---|---|---|---|---|
| Haroune Youcef | 1.0 | 0.75 | 0.5 | 2.25 |
| Ahmad Malli | 2.0 | 2.5 | 2.0 | 6.5 |
| Soudabeh Zabihi-Torbati | 1.0 | 1.0 | 0.75 | 2.75 |
| Maliheh Sharafi | 1.0 | 0.75 | 0.75 | 2.5 |
| David Ungureanu | 1.5 | 0.75 | 1.5 | 3.75 |
| Amal Farhane | 1.0 | 1.0 | 0.75 | 2.75 |
| Tudor Mafteuta | 2.0 | 1.0 | 2.0 | 5.0 |
