# Amal - independent Sprint 1 acceptance report

## Course-brief cross-check

The user supplied `SOEN341_CareerConnect_Project_Sprint1.pdf` after this contribution's initial PR publication. Read all seven pages by PDF text extraction. Pages 2-3 require a personal AI-log PDF, prompt/response evidence, validation, decisions, reflection and responsible person; these are present in this contribution. Page 5 includes individual contribution evidence in the rubric. Page 2 requires a team demonstration of at least two basic features and recommends registration/login and resume/profile functionality; this report does not certify the team's demo or claim authentication is implemented. Page 4's 10 AI-generated stories and separate human brainstorming are team requirements outside this acceptance-testing ownership; no retrospective activity is invented. The final submission remains explicitly outside scope. Team/human review of AI output remains pending.

## Provenance and scope

Prepared during the actual session on 2026-09-27 (America/Toronto), 2026-09-28 UTC. No hours are claimed. Responsible contributor: Amal; additional automated execution and drafting: ChatGPT Work/Codex with GitHub connector.

**Current-main tested SHA:** `0f5f813a0f2d4447deedaf1c511ef5c595a01a9d`.
**Amal's earlier manually tested SHA:** `6db0f6a6c3dff1630b44e17c4d3431d869bc1762`.

The GitHub compare between those commits contains documentation and CI changes, with no client/server application-code or dependency-file changes. Earlier results remain explicitly attributed to Amal and their original SHA; this is not a claim that the assistant repeated those manual tests.

Read: CONTRIBUTING.md, AI_COLLABORATION.md, AI_Log/README.md and template, PR template, README.md, Ahmad's demo guide, Definition of Ready, test strategy, source and package manifests, and issues [#1](https://github.com/madmalli05/SOEN341-Randoms/issues/1), [#2](https://github.com/madmalli05/SOEN341-Randoms/issues/2), [#3](https://github.com/madmalli05/SOEN341-Randoms/issues/3), [#4](https://github.com/madmalli05/SOEN341-Randoms/issues/4). The complete pinned tree contained no AGENTS.md and no existing verified Amal folder; `AI_Log/Amal/` was created as authorized.

## Earlier evidence supplied by Amal (not repeated manual execution)

Environment: macOS; Node v24.21.0; npm 11.19.0. Exact date, screenshots, fixture sizes, field values, and command output were not supplied and are not invented.

| Check | Expected | Actual supplied by Amal | Attribution |
|---|---|---|---|
| `npm install` | Dependencies install | Succeeded | Amal verified, earlier SHA |
| `npm run dev` | Application starts | Succeeded | Amal verified, earlier SHA |
| Profile save | Valid changes save | Manually successful | Amal verified, earlier SHA |
| Required-field validation | Missing required fields rejected | Manually successful | Amal verified, earlier SHA |
| PDF upload | Supported file accepted | Manually successful | Amal verified, earlier SHA |
| DOCX upload | Supported file accepted | Manually successful | Amal verified, earlier SHA |
| Resume deletion | Selected entry removed | Manually successful | Amal verified, earlier SHA |

## Fresh checkout, environment, and setup

Linux x86_64, kernel 6.18.44; Node v24.19.0; npm 11.9.0. Private-repository read/write access through the GitHub connector was available. The initial exact terminal command was:

```bash
git clone --branch main --single-branch https://github.com/madmalli05/SOEN341-Randoms.git careerconnect
```

It failed with `fatal: could not read Username for 'https://github.com': No such device or address`. This is a terminal credential limitation, not proof of a repository defect.

Fallback: queried `branches/main`, fetched the recursive tree and every file with the GitHub connector pinned to the tested SHA, decoded base64, and verified each Git blob SHA-1. Reconstructed the signed Git commit from its API verification payload/signature, verified its exact SHA, and verified the complete root tree `333b8b7264c5636e0dfce568bdfdcde786b34131`. Initialized a fresh shallow Git checkout at that original commit, set origin, and created `docs/issue-4-amal-acceptance`. No prior local checkout was reused. See [source manifest](../../AI_Log/Amal/evidence/source-verification.json). This was an API-restored checkout, not a successful terminal clone.

On an authenticated machine, reproduce the pinned checkout with:

```bash
git clone --branch main --single-branch https://github.com/madmalli05/SOEN341-Randoms.git careerconnect
cd careerconnect
git checkout --detach 0f5f813a0f2d4447deedaf1c511ef5c595a01a9d
git rev-parse HEAD
npm install
npm run dev
```

Prerequisites: private repository access, Git, Node/npm compatible with the installed Vite engines (`^20.19.0 || >=22.12.0`), package-registry access, and free ports 5173/3001. This prototype needs no database, real account, credentials file, or real resume. Commands run from the repository root.

Actual commands executed in this run:

```bash
npm install > ../install.log 2>&1
npm run dev > ../dev.log 2>&1
npm test > ../tests.log 2>&1 && npm run build > ../build.log 2>&1
# Separate build invocation also succeeded:
npm run build > ../build.log 2>&1
# Diagnostic attempt, also failed at the watcher IPC listener:
TMPDIR=/workspace/scratch/2f57f5490adb/tsx-tmp npm run dev > ../dev-workaround.log 2>&1
# Compiled application launch and HTTP health check (same shell session):
node server/dist/index.js > ../compiled-server.log 2>&1 &
server_pid=$!
curl --retry 3 --retry-connrefused --retry-delay 1 -sS http://localhost:3001/api/health
kill "$server_pid"
# Remaining API cases; starts and stops its own server on 3107:
node AI_Log/Amal/evidence/remaining-checks.mjs > AI_Log/Amal/evidence/api-results.json
```

Installation succeeded (517 packages). `npm run dev` did **not** complete successfully here: Vite reported ready, but `tsx watch` failed with `listen EPERM` creating its IPC pipe. Changing TMPDIR did not resolve it. The compiled server started and returned HTTP 200 health JSON. Do not conflate that fallback with a successful documented dev startup. Amal's macOS startup success is retained above.

`npm test`: five server tests and one client component test passed. This was an existing automated regression suite; overlapping coverage does not mean Amal's manual work was performed again. `npm run build`: server TypeScript and client TypeScript/Vite passed. Logs are in [evidence](../../AI_Log/Amal/evidence/).

## Additional checks actually executed

All rows below ran against the unchanged compiled current-main application. The [script](../../AI_Log/Amal/evidence/remaining-checks.mjs) contains exact requests, fixtures, assertions and process-restart steps; [raw results](../../AI_Log/Amal/evidence/api-results.json) contain statuses, response bodies and the execution timestamp. The small PDF fixture contains only synthetic QA text. Boundary fixtures pad that PDF with spaces to the stated byte sizes. These check MIME/size behavior, not document-content inspection.

| ID | Reproduction / expected | Actual | Result / layer |
|---|---|---|---|
| A01 | GET `/api/health`; expect 200 and status ok | 200, status ok | PASS / HTTP API |
| A02 | PUT valid synthetic profile with fullName replaced by three spaces; expect 400 | 400, correction message and minimum-length detail | PASS / HTTP API |
| A03 | PUT headline of 121 x characters; expect 400 | 400, maximum 120 detail | PASS / HTTP API |
| A04 | Seed synthetic PDF, GET resumes; expect matching name, size, MIME, ID and timestamp | Matching 1,382-byte record returned | PASS / HTTP API |
| A05 | POST text/plain `unsupported.txt`; expect 400 and type message | 400, Only PDF and DOCX resumes are accepted. | PASS / HTTP API |
| A06 | POST application/pdf, 5,242,879 bytes; expect 201 | 201 | PASS / HTTP API |
| A07 | POST application/pdf, 5,242,880 bytes; expect 201 | 201 | PASS / HTTP API |
| A08 | POST application/pdf, 5,242,881 bytes; expect 413 | 413, Resume must be 5 MB or smaller. | PASS / HTTP API |
| A09 | Save synthetic marker profile, upload PDF, issue fresh GETs; expect retained values within same process | Marker profile and resume returned | PASS / HTTP API reload analogue only |
| A10 | Terminate server process, start new process, GET profile/resumes; expect documented reset | Default Demo Job Seeker profile, empty list | PASS / actual process restart, API observation |

Profile and PDF writes in A04/A09 were setup for the remaining listing/persistence checks, not new claims of manual happy-path coverage. No additional DOCX or manual deletion run was claimed.

## Browser checks and unperformed checks

Browser tooling was available, but opening `http://localhost:5173` returned `net::ERR_BLOCKED_BY_CLIENT`. Therefore no current-session browser acceptance test or useful application screenshot was obtained. The tool's blocked navigation is access evidence, not an application failure. No access-control bypass or public deployment was attempted.

| UI check still needed | Reproducible steps and expected outcome | Status |
|---|---|---|
| Resume list presentation | Upload synthetic PDF; inspect filename, size/date and Remove action | NOT EXECUTED - browser blocked |
| Unsupported-type feedback | Choose a synthetic .txt using all-files selection if needed; expect rejection and no new entry | NOT EXECUTED - browser blocked; API A05 passed |
| Oversized-file feedback | Choose synthetic PDF of 5,242,881 bytes; expect clear size error and no new entry | NOT EXECUTED - browser blocked; API A08 passed |
| Browser reload retention | Save a marker profile and upload fixture; reload tab; expect same values/list | NOT EXECUTED - browser blocked; A09 is API-only |
| Browser display after restart | Restart server, reload tab; expect default profile and empty list | NOT EXECUTED - browser blocked; process reset A10 passed |
| Current-SHA visual profile validation | Enter whitespace-only name/overlength headline; save; expect visible error | NOT EXECUTED - browser blocked; API A02/A03 passed |

Registration/login/logout are **UNAVAILABLE in this snapshot**, not failed or passed. README defers integration; inspected App.tsx has no authentication UI and app.ts exposes only health/profile/resume routes. Issues #1/#2 remain open. No account, credential or logout tests were executed. Authenticated ownership, persistent storage, file retrieval, document-content validation, older Node runtime execution, other browsers and production deployment were not verified. They are outside this run's executed evidence.

## Findings and proposed setup-document corrections

1. **Confirmed documentation mismatch:** README and Ahmad's demo guide say Node 20 or newer, while installed Vite and its React plugin declare `^20.19.0 || >=22.12.0`. [Issue #31](https://github.com/madmalli05/SOEN341-Randoms/issues/31) records exact reproduction and expected/actual behavior. This is a metadata comparison, not a claimed runtime failure on Node 20.0. Checked all open/closed repository issues; no specific duplicate existed. #20 is the broader related setup task.
2. **Environment limitation:** watcher IPC EPERM and browser localhost blocking prevent claiming the documented dev flow passed in this runner. No application defect issue filed for these environment errors.
3. **Expected prototype limitation:** restart clears profile/resume metadata; confirmed by execution and consistent with documentation. It is not filed as a defect. MIME allowlisting does not establish file-content authenticity; no security approval is implied.

Proposed wording for README.md and the demo guide (not applied to either file):

> Use Node.js 20.19.x or later in the 20.x line, or Node.js 22.12.0 or newer, with npm. Authenticate to the private repository, clone it, and run the commands below from its root. This prototype requires no database setup. Open http://localhost:5173; the API uses port 3001. The upload limit is 5 MiB (5,242,880 bytes), inclusive. Profile and resume metadata reset only when the API process restarts; an ordinary browser reload should retain them while that process remains running. Only metadata is retained; uploaded file bytes are not persisted.

Proposed troubleshooting addition:

> If a restricted runner prevents the tsx watcher from creating its IPC pipe, record the error separately. `npm run build` followed by `npm run start --workspace server` can launch the compiled API for HTTP checks. This does not validate the full frontend/dev flow; browser testing still needs a browser that can reach the local app.

The compiled launch was exercised directly with `node server/dist/index.js`; the start script is an inspected equivalent, not a separately executed command. README, application code, other members' logs, and shared planning files remain untouched. No merge, self-approval, teammate message, or Moodle package was prepared.
