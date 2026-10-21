import { AuthStore } from "./auth.js";

const email = process.argv[2];
if (!email) {
  console.error("Usage: npm run seed:recruiter -- <existing-account-email>");
  process.exitCode = 1;
} else if (!new AuthStore().assignRoleForSeed(email, "recruiter")) {
  console.error("Account not found. Register the account before assigning its recruiter role.");
  process.exitCode = 1;
} else {
  console.log(`Recruiter role assigned to ${email.trim().toLowerCase()}.`);
}
