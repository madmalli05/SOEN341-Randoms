# Ahmad Malli — Sprint 2 AI log

## 2026-10-01: registration/login and local demo setup

Tool: OpenAI Codex, in the ongoing CareerConnect conversation.

### Actual user prompt

> I low-key have no idea how to start the app, where to run it, how to see it. Generally no idea. Can you guide me to do that here on my laptop, so I can show it to the TA? And let's complete registration and log in as well. That's okay we can do it

### Relevant actual AI response excerpt

> Registration and login are implemented on the server, and profile/resume access now requires a signed-in account. I’m connecting the login screen and testing that one user cannot access another user’s records.
>
> Accounts will survive an app restart. Profile edits and resume records still use the existing temporary demo storage; I’ll make that limitation clear in the demo instructions.

### AI-produced work

Registration and login/logout APIs and React forms; salted password hashing; HttpOnly cookie sessions; account-scoped profile/resume access; local account persistence; automated tests; Mac startup/demo instructions. See this branch's commit and PR for the exact generated changes. Related stories: #1 and #2.

### Validation and boundaries

Agent validation: 19 server tests and 4 client tests pass, including existing profile/resume regressions plus auth flow, isolation, duplicate/invalid input, password persistence, logout, form submission and session restoration. Server and client production builds pass. Validation will also run in GitHub Actions on the PR.

Human review and the actual laptop/TA demo have not been performed by the AI and are not claimed here. Ahmad and reviewers should record their real outcomes after running the demo. No historical AI conversation or teammate contribution was fabricated. Existing resume file retention and temporary profile storage limitations remain documented.
