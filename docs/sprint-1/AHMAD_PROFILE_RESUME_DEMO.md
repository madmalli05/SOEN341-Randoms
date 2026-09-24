# Ahmad Malli: Profile and Resume Sprint 1 Demo

## Scope

This vertical slice implements Ahmad's assigned Sprint 1 work for US-03 and US-04:

- View and edit a job-seeker profile
- Validate and save profile fields
- Upload PDF or DOCX resumes up to 5 MB
- List uploaded resume metadata
- Remove an uploaded resume
- Show clear success and error feedback

## Prototype boundaries

- The API uses one synthetic demo user until the registration/login work is integrated.
- Profile and resume metadata are stored in memory and reset when the server restarts.
- File bytes are validated but not persisted. PostgreSQL/Prisma and secure object storage are later-sprint integration work.
- Never demonstrate with a real resume or personal information.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:3001.

## Validate

```bash
npm test
npm run build
```

## Demo script

1. Open the profile page and explain that the current identity is synthetic.
2. Change the headline, location, or skills and click **Save profile**.
3. Show the success message.
4. Attempt to upload a `.txt` file and show the rejection.
5. Upload a small synthetic PDF or DOCX.
6. Show the name, size, and date in the resume library.
7. Remove the resume.
8. Explain that tests cover validation, supported file types, listing, and deletion.

## Acceptance evidence

| Story | Criterion | Evidence |
|---|---|---|
| US-03 | Authenticated job seeker can view the profile | `GET /api/profile` and populated form; demo identity stands in for the authentication branch |
| US-03 | Valid changes can be saved | `PUT /api/profile`, Zod validation, success state, automated test |
| US-03 | Invalid data is rejected | Zod schema returns HTTP 400; automated test |
| US-04 | PDF/DOCX upload within limit | Multer MIME allowlist and 5 MB limit; upload flow and test |
| US-04 | Resume records can be viewed | `GET /api/resumes` and resume library UI |
| US-04 | User can remove their resume | `DELETE /api/resumes/:id`, UI action, automated test |

## Security and privacy notes

- No credentials, API keys, or real resumes are committed.
- The demo keeps file bytes only in process memory for the duration of the request.
- Production work must add authenticated ownership checks, malware scanning, persistent metadata, secure object storage, retention rules, and access logging.
