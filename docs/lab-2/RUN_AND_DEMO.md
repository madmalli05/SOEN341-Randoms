# Lab 2: run CareerConnect on a Mac

> **Historical guide.** This describes the Sprint 1 Lab 2 branch `feature/lab2-registration-login`, which ran without a database. Current `main` (Sprint 2) requires PostgreSQL: follow the setup in the [README](../../README.md) and [server/README.md](../../server/README.md) instead. Node.js must be 20.19+ (20.x), 22.12+ (22.x) or 24+.

## Start

1. Install Node.js 22 (22.12 or newer) from https://nodejs.org/en/download if needed. Open a new Terminal after installation.
2. Download the `feature/lab2-registration-login` branch ZIP from GitHub while signed in and unzip it.
3. Open Terminal (Command + Space, type Terminal, press Return). Type `cd ` including the space, drag the extracted folder from Finder into Terminal, and press Return. Use the folder containing the root `package.json`, `client`, and `server`.
4. Run `node -v` and `npm -v` to confirm installation.
5. Run `npm ci` once and wait for it to finish.
6. Run `npm run dev`. Leave this Terminal running.
7. Open http://localhost:5173 in your browser. The API runs at http://localhost:3001 behind Vite's proxy. No API key, database service, or `.env` file is needed for this local demonstration.
8. To stop, press Control + C in Terminal. To start again, return to this folder and run `npm run dev`.

Use `localhost`, not a different hostname. Port 5173 is fixed so the origin check remains consistent. If a port is already occupied, stop the previous copy of the app rather than changing ports.

## Five-minute TA demonstration

1. Click **New here? Create an account**. Use a synthetic name, email (for example `demo@example.com`), and a demo-only password of at least eight characters. No email delivery is required.
2. Registration signs you in. Save a profile with a name, headline, location and skills.
3. Upload a synthetic PDF or DOCX of at most 5 MB. Show its listed filename and remove it.
4. Refresh the browser: the login session remains active.
5. Log out. Try logging in with a wrong password: show the generic error. Log in with the correct password: show the profile again.
6. Log out and register a second account. Its profile and resume list are separate.
7. Open GitHub Actions to show the checks for this branch. Optionally run `npm test` in a second Terminal opened in the same folder.

## Implemented boundaries

- Passwords use per-account random salts and Node's asynchronous scrypt; plaintext passwords are not stored.
- Sessions are random, expire after eight hours and use HttpOnly, SameSite=Lax cookies. Logout revokes the server session. Cookies also use Secure in production.
- All profile/resume routes require login and are scoped to the authenticated account. Registration/login requests have a basic per-IP rate limit and cross-origin writes are rejected.
- Accounts persist locally in `server/data/accounts.json` when using the root `npm run dev` command. This ignored directory must not be committed or shared.
- Sessions end when the server restarts. Profile edits and resume metadata also reset on restart. Resume file contents are still not retained or downloadable; this change does not complete Sprint 2 resume management.
- This is a single-process local lab implementation. Password reset, email verification, shared production persistence and production deployment are outside this change.

## If something fails

- `node: command not found` / `npm: command not found`: install Node and reopen Terminal.
- `ENOENT ... package.json`: Terminal is in the wrong folder; repeat the `cd` and drag-folder step.
- `EADDRINUSE` / port already in use: stop the other app instance with Control + C.
- Browser cannot connect: leave `npm run dev` running and check its error output.
- Duplicate email: log in to the existing account or use another synthetic email.
- Too many attempts: wait one minute before trying again.
