# Tests

Automated tests live next to the code they test:

- `server/test/`: API and backend tests (Jest + Supertest)
- `client/src/*.test.tsx`: frontend component tests (Jest + React Testing Library)

Run everything from the repository root:

```bash
npm test
```

CI runs the same commands on every pull request (`.github/workflows/ci.yml`).

The testing approach, rules, and Sprint 1 test plan are in [Test Strategy](../docs/process/TEST_STRATEGY.md).

Every implemented user story must have a validation plan and evidence that its acceptance criteria pass.
