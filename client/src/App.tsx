import { useEffect, useState, type FormEvent } from "react";
import { api, type User, type UserRole } from "./api";
import { ProfilePage } from "./features/profile/ProfilePage";
import { RecruiterDashboard } from "./features/recruiter/RecruiterDashboard";

export { ProfilePage } from "./features/profile/ProfilePage";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api.me()
      .then(value => { if (active) setUser(value); })
      .catch(() => { if (active) setError("Cannot reach the server. Check that npm run dev is running, then refresh."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const credentials = {
      fullName: String(form.get("fullName") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? "")
    };
    const role: UserRole = form.get("recruiterAccount") === "on" ? "recruiter" : "job_seeker";
    try {
      const account = await api.authenticate(mode, mode === "register" ? { ...credentials, role } : credentials);
      setUser(account);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    setError("");
    try {
      await api.logout();
      setUser(null);
      setMode("login");
    } catch {
      setError("Could not log out. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <main><p role="status">Loading your account…</p></main>;
  if (user) return <>
    <nav className="account-bar" aria-label="Account">
      <span>Signed in as {user.email}</span>
      <button onClick={() => void logout()} disabled={busy}>Log out</button>
    </nav>
    {error && <p role="alert" className="message error">{error}</p>}
    {user.role === "recruiter"
      ? <RecruiterDashboard key={user.id} role={user.role} />
      : <ProfilePage key={user.id} />}
  </>;

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <span className="eyebrow">CAREERCONNECT</span>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p>{mode === "login" ? "Sign in to continue to your career workspace." : "Your profile and resumes, in one place."}</p>
        {error && <p role="alert" className="message error">{error}</p>}
        <form onSubmit={event => void submit(event)}>
          {mode === "register" && <>
            <label>Full name<input name="fullName" autoComplete="name" required minLength={2} /></label>
            <label className="checkbox-label"><input type="checkbox" name="recruiterAccount" /> Create a recruiter account</label>
          </>}
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} /></label>
          <button className="primary" type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button>
        </form>
        <button className="text-button" type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "Create an account" : "Already have an account? Sign in"}
        </button>
      </section>
    </main>
  );
}
