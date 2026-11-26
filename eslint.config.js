// Static analysis run in CI (Sprint 4, David): TypeScript rules for client and server, React Hooks rules for the client.
// Generated Prisma code and build output are excluded. Run locally with `npm run lint`.
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["**/dist/**", "**/node_modules/**", "**/coverage/**", "server/src/generated/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["client/src/**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    languageOptions: { globals: globals.browser },
    rules: { ...reactHooks.configs.recommended.rules }
  },
  {
    files: ["server/**/*.ts"],
    languageOptions: { globals: globals.node }
  }
);
