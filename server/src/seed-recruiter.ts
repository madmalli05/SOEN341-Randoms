import { AuthStore } from "./auth.js";
import { database } from "./database.js";

const email = process.argv[2];
const companyName = process.argv.slice(3).join(" ").trim();
if (!email || !companyName) {
  console.error('Usage: npm run seed:recruiter -- <existing-account-email> "<company-name>"');
  process.exitCode = 1;
} else {
  try {
    if (!await new AuthStore(database()).assignRoleForSeed(email, "recruiter", companyName)) {
      console.error("Account not found. Register the account and provide a company name.");
      process.exitCode = 1;
    } else {
      console.log(`Recruiter role and company "${companyName}" assigned to ${email.trim().toLowerCase()}.`);
    }
  } finally {
    await database().end();
  }
}
