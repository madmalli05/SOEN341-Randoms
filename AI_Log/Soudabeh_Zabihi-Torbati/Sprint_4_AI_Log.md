# Sprint 4 AI Usage Log

**Team member:** Soudabeh Zabihi-Torbati (GitHub `soudabehzt`)  
**Sprint:** 4  
**Project:** CareerConnect

This log covers my AI use for my Sprint 4 package (#112, PR #124). All entries come from one Claude Code session.

**AI tool for every entry:** Claude Code in the Claude desktop app, with access to my local clone of the repository, a terminal and GitHub through the `gh` command line. The model was switched during the session (including Claude Haiku 5.5 and Claude Sonnet 5.5).  
**Chat link:** none; Claude Code sessions have no stable public link. The prompts below are copied exactly as I typed them.

## Entry AI-001

**Task ID/Title:** #112 setup: baseline check before any change  
**Date:** 2026-11-26 (EST, evening)  
**Purpose of AI Use:** Set up the `integration/sprint4` branch locally, run the baseline tests the wave 1 brief requires, and understand the failures.  
**AI Tool:** Claude Code (see above)  
**Related Issue/PR/File:** #112, #122; `server/src/database.ts`; wave 1 brief `03_soudabeh_zabihi-torbati_wave1.md` (attached to the chat)  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

```text
should i doupdate my branch and push bmy chnages?
```

```text
yes go ahead,update the local copy to the exac copy of integrations branch and work and push from there
```

```text
what is th4 baseline failure
```

```text
what would fix it
```

```text
install node 24
```

```text
after the 26 are now good,how or who do we fix #2?
```

### Relevant AI response

- On Node 20.20.2 the baseline at `06616ae` failed: server 27 failed and 155 passed; the build passed. 26 failures came from the resume PDF library (`ReferenceError: Iterator is not defined`), which needs a newer Node. 1 failure was a posting-lifecycle test whose timestamps were 5 hours off.
- After installing Node 24.22.3: server 181 of 182 passed. The remaining failure was the time-zone one: on a machine whose PostgreSQL runs in Montreal time, `NOW()` was stored as local time but read back as UTC.
- First suggested fix: change only the job insert in `jobs.ts`. Claude then said this was not enough and suggested fixing `server/src/database.ts` instead (read timestamps as UTC and set the connection's time zone to UTC). It tested that on a scratch copy: server 182 of 182, client 76 of 76.

### AI-suggested content

Install Node 24, and fix the time-zone problem in `database.ts` rather than in one query.

### Validation

- I saw each test count on my own run.
- Ahmad fixed the same defect upstream in #122 (merge `64c392e`). After rebasing onto it, my baseline was green: server 182/182 (17 suites), client 76/76 (11 suites), build passed.
- I did not push Claude's fix; the team used Ahmad's #122.

### Decision

Modified. The first suggestion was rejected; the second matched the fix the team merged in #122.

### Reflection

The brief said to stop and report if the baseline fails instead of working around it. Doing that showed a real defect that affected anyone whose database runs in Montreal time, and that the README's Node 20 claim was wrong (later corrected in #137).

## Entry AI-002

**Task ID/Title:** #112 application lifecycle and notification guarantees (wave 1 package)  
**Date:** 2026-11-26 (EST, evening)  
**Purpose of AI Use:** Complete the wave 1 package: run and read the three test files, map the brief to existing tests, fill any gap with the smallest test, write the contract note, and open the PR.  
**AI Tool:** Claude Code (see above)  
**Related Issue/PR/File:** #112, PR #124 (commit `d82aa2e`); `server/test/notifications.test.ts`; `docs/sprint-3/NOTIFICATIONS.md`  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

```text
when everything is clear and tested and green on my side and for my tasks push and open a PR and ask ahmad for a review and a merge
```

```text
run these
git fetch origin
git checkout <her-branch>
git rebase origin/integration/sprint4
```

### Relevant AI response

- The three test files passed: `applications.test.ts` 14/14, `notifications.test.ts` 11/11, `acceptance-sprint3.test.ts` 5/5.
- Every item in the brief already had a test. One case was not covered: one account's "mark all read" must not change another account's notices.
- Claude wrote one test for that case and a "Sprint 4 contract" section for `NOTIFICATIONS.md`: which events create which notices, which writes share a transaction, the five statuses, and the time-zone rules.
- It drafted the PR description with a brief-to-test table, the shared contracts, exact commands and results, NOT RUN items and known risks, then opened PR #124 and requested Ahmad's review.

### AI-suggested content

One new test, `leaves other accounts' notices unread when one account marks all read`, and the contract section (+38 lines in total, no application code changed).

### Validation

- To check the test really guards something, the recipient filter in `markAllRead` was removed temporarily: the new test failed (expected 1, received 0) and the other 11 passed. The file was then restored.
- Final local run on Node 24.22.3: `notifications.test.ts` 12/12, server 183/183, client 76/76, build passed, ESLint on the changed file passed.
- The contract note was checked against the source files it describes.
- GitHub Actions "Test and build" passed on the PR. Ahmad merged it into `integration/sprint4` on 2026-11-27, and it reached `main` through #129 on 2026-11-30.
- The PR description listed the CI result as NOT RUN because no result existed yet when it was written.

### Decision

Accepted.

### Reflection

Most of the brief was already covered, so the useful work was mapping each item to its test and finding the one real gap, rather than adding duplicate tests. Making the test fail on purpose showed it protects something.

## Entry AI-003

**Task ID/Title:** Status check of #112  
**Date:** 2026-11-30  
**Purpose of AI Use:** Check whether my Sprint 4 part was complete.  
**AI Tool:** Claude Code (see above)  
**Related Issue/PR/File:** PR #124, #129; `docs/sprint-4/SPRINT_PLAN.md`  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

```text
is my task done?
```

### Relevant AI response

- PR #124 was merged and its changes were on `integration/sprint4` and later on `main`; issue #112 was closed.
- My Sprint 3 and Sprint 4 AI logs and contribution records were still missing.
- `SPRINT_PLAN.md` credited my PR with the rollback test (which already existed) and said CI was not run on it (it ran and passed).

### AI-suggested content

Ask Tudor to correct the sprint plan; write my own records.

### Validation

Checked against GitHub: PR state, merge commits and the branch contents.

### Decision

Accepted.

### Reflection

Merged did not mean finished: the records were still missing.
