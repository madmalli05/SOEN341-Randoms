# Haroune foundation verification — October 25, 2026

## Clean-checkout environment

- Base: `origin/main` at `3003bfd`
- Node.js: 24.19.0 (supported range: `^20.19 || ^22.12 || >=24.0`)
- npm: 11.9.0
- PostgreSQL: 17 Alpine, separate Docker Compose services on ports 5432 and 5433
- Checkout: fresh single-branch clone with a new Compose project and new development volume/test tmpfs

## Commands executed

```sh
cp .env.example .env
docker compose up -d postgres postgres-test
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm test
npm run build
npm run dev
```

Prisma Client 7.10.1 generated successfully. The initial migration applied through Prisma, and the repeatable synthetic seed created two users and representative active/closed jobs. The live server and Vite proxy returned healthy responses.

The test database reset prepared only `careerconnect_test`. Supplying the development database as `TEST_DATABASE_URL` failed before any reset with `Refusing to reset 'careerconnect'; test database names must end in _test`; the two seeded development users remained present afterward. The follow-up test script also rejects equal `DATABASE_URL` and `TEST_DATABASE_URL` values and applies all committed Prisma migrations instead of a hard-coded SQL file.

## Actual results

- Server: 8 suites, 54 tests passed.
- Client: 6 suites, 35 tests passed.
- Server TypeScript build: passed.
- Client TypeScript/Vite build: passed (42 modules transformed).
- Live smoke: health, `{ jobs, pagination }`, combined filters, pagination validation, active detail, invalid/closed 404s, recruiter-role injection rejection, seeded recruiter login, company and authenticated role all passed.
- A synthetic resume upload wrote under `server/data/resume-files`; no accidental `server/server/data` path was created.

This is automated/local evidence. It does not claim peer approval, browser acceptance by another person, issue closure or Project Done status.
