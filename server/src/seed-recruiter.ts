import { AuthStore } from "./auth.js";

const email = process.argv[2];
const companyName = process.argv.slice(3).join(" ").trim();
if (!email || !companyName) {
  console.error('Usage: npm run seed:recruiter -- <existing-account-email> "<company-name>"');
  process.exitCode = 1;
} else if (!new AuthStore().assignRoleForSeed(email, "recruiter", companyName)) {
  console.error("Account not found or company name is invalid. Register the account and provide a company name.");
  process.exitCode = 1;
} else {
  console.log(`Recruiter role and company "${companyName}" assigned to ${email.trim().toLowerCase()}.`);
}
