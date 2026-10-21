import { Component, type ComponentType, type FormEvent, type ReactNode, Suspense, useEffect, useState } from "react";
import { api, type User, type UserRole } from "./api";
import { ProfilePage } from "./features/profile/ProfilePage";
import { RecruiterDashboard } from "./features/recruiter/RecruiterDashboard";

export { ProfilePage } from "./features/profile/ProfilePage";

export type FeaturePages = Partial<Record<"jobs" | "applications" | "recruiter", ComponentType>>;
type Page = "profile" | "jobs" | "applications" | "recruiter";
const labels: Record<Page, string> = { profile: "Profile & resumes", jobs: "Jobs", applications: "My applications", recruiter: "Recruiter dashboard" };

class FeatureBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <main><h1>Page unavailable</h1><p role="alert">We could not load this page. Try another section or refresh to retry.</p></main> : this.props.children;
  }
}

export default function App({ pages = {} }: { pages?: FeaturePages }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState<Page>("profile");

  const openAccount = (account: User | null) => {
    setUser(account);
    setPage(account?.role === "recruiter" ? "recruiter" : "profile");
  };

  useEffect(() => {
    let active = true;
    api.me().then(value => { if (active) openAccount(value); })
      .catch(() => { if (active) setError("Cannot reach the server. Check that npm run dev is running, then refresh."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const role: UserRole = form.get("recruiterAccount") === "on" ? "recruiter" : "job_seeker";
    try {
      const account = await api.authenticate(mode, {
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        ...(mode === "register" ? { role } : {})
      });
      openAccount(account);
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
      openAccount(null);
      setMode("login");
    } catch {
      setError("Could not log out. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <main><p role="status">Loading your account…</p></main>;
  if (user) {
    const allowed: Page[] = user.role === "recruiter" ? ["recruiter"] : ["profile", "jobs", "applications"];
    const activePage = allowed.includes(page) ? page : allowed[0];
    const Feature = activePage === "profile" ? ProfilePage : activePage === "recruiter" ? null : pages[activePage];
    return <>
      <nav className="account-bar" aria-label="Account">
        <span>Signed in as {user.email}</span>
        <button onClick={() => void logout()} disabled={busy}>Log out</button>
      </nav>
      <nav className="workspace-nav" aria-label="Workspace">
        {allowed.map(item => <button key={item} type="button" aria-current={activePage === item ? "page" : undefined} onClick={() => setPage(item)}>{labels[item]}</button>)}
      </nav>
      {error && <p role="alert" className="message error">{error}</p>}
      <FeatureBoundary key={`${user.id}:${activePage}`}>
        <Suspense fallback={<main><p role="status">Loading {labels[activePage].toLowerCase()}…</p></main>}>
          {activePage === "recruiter"
            ? <RecruiterDashboard role="recruiter" companyName={user.companyName} />
            : Feature
              ? <Feature />
              : <main><h1>{labels[activePage]}</h1><p role="status">This section is being prepared. Please check back soon.</p></main>}
        </Suspense>
      </FeatureBoundary>
    </>;
  }

  return (
    <main className="auth-page">
      <header className="hero"><div><span className="eyebrow">CAREERCONNECT</span><h1>{mode === "login" ? "Welcome back." : "Start your next chapter."}</h1><p>Your profile and resumes, in one place.</p></div></header>
      <form className="card auth-card" onSubmit={event => void submit(event)} key={mode}>
        <h2>{mode === "login" ? "Log in" : "Create an account"}</h2>
        {error && <p role="alert" className="message error">{error}</p>}
        {mode === "register" && <>
          <label>Full name<input name="fullName" autoComplete="name" required minLength={2} maxLength={80} /></label>
          <label className="role-choice"><span><input type="checkbox" name="recruiterAccount" /> Create a recruiter account</span></label>
        </>}
        <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
        <label>Password<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} maxLength={128} /><small>At least 8 characters.</small></label>
        <button className="primary" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
        <button className="auth-switch" type="button" disabled={busy} onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "New here? Create an account" : "Already registered? Log in"}</button>
      </form>
    </main>
  );
}
