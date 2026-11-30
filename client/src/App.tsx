import { Component, lazy, type ComponentType, type FormEvent, type ReactNode, Suspense, useEffect, useState } from "react";
import { api, type User, type UserRole } from "./api";
import { ProfilePage } from "./features/profile/ProfilePage";
import { notificationsApi, type NoticeTarget } from "./features/notifications/api";

const RecruiterDashboard = lazy(() => import("./features/recruiter/RecruiterDashboard")
  .then(({ RecruiterDashboard: dashboard }) => ({ default: dashboard })));

const RecruiterProfile = lazy(() => import("./features/recruiter/RecruiterProfile")
  .then(({ RecruiterProfile: profile }) => ({ default: profile })));

export { ProfilePage } from "./features/profile/ProfilePage";

export type FeaturePages = {
  analytics?: ComponentType;
  jobs?: ComponentType<{ onApply?: (jobId: string) => void }>;
  applications?: ComponentType<{ jobId?: string }>;
  recruiter?: ComponentType<{ role: UserRole; companyName?: string }>;
  notifications?: ComponentType<{ role: UserRole; onNavigate?: (target: NoticeTarget) => void; onUnreadChange?: (count: number) => void }>;
};
type Page = "profile" | "jobs" | "applications" | "recruiter" | "recruiterProfile" | "analytics" | "notifications";
const labels: Record<Page, string> = { analytics: "Analytics", profile: "Profile & resumes", jobs: "Jobs", applications: "My applications", recruiter: "Recruiter dashboard", recruiterProfile: "Recruiter profile", notifications: "Notifications" };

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
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState<Page>("profile");
  const [applicationJobId, setApplicationJobId] = useState<string>();
  const [unread, setUnread] = useState(0);

  const openAccount = (account: User | null) => {
    setUser(account);
    setUnread(0);
    setApplicationJobId(undefined);
    setPage(account?.role === "recruiter" ? "recruiter" : "profile");
  };

  // #93: unread badge. Refreshed on navigation and once a minute; failures simply hide the badge.
  useEffect(() => {
    if (!user) return;
    let active = true;
    const refresh = () => Promise.resolve().then(() => notificationsApi.unreadCount()).then(count => { if (active) setUnread(count); }).catch(() => undefined);
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [user, page]);

  const passwordRequirements = [
    { label: "Minimum 8 characters", valid: password.length >= 8 },
    { label: "At least 1 number", valid: /\d/.test(password) },
    { label: "At least 1 special character", valid: /[^A-Za-z0-9]/.test(password) }
  ];

  useEffect(() => {
    let active = true;
    api.me().then(value => { if (active) openAccount(value); })
      .catch(() => { if (active) setError("Cannot reach the server. Check that npm run dev is running, then refresh."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mode === "register" && !passwordRequirements.every(requirement => requirement.valid)) {
      setError("Meet all password requirements before creating your account.");
      return;
    }
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const credentials = {
      fullName: String(form.get("fullName") ?? ""),
      email: String(form.get("email") ?? ""),
      password
    };
    try {
      const account = await api.authenticate(mode, credentials);
      setPassword("");
      setShowPassword(false);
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
      setPassword("");
      setShowPassword(false);
      setMode("login");
    } catch {
      setError("Could not log out. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <main><p role="status">Loading your account…</p></main>;
  if (user) {
    const allowed: Page[] = user.role === "recruiter" ? ["recruiter", "recruiterProfile", "notifications"] : ["profile", "jobs", "applications", "analytics", "notifications"];
    const activePage = allowed.includes(page) ? page : allowed[0];
    const Feature = activePage === "profile" ? ProfilePage : activePage === "recruiter" || activePage === "recruiterProfile" || activePage === "notifications" ? null : pages[activePage];
    return <>
      <nav className="account-bar" aria-label="Account">
        <span>Signed in as {user.email}</span>
        <button onClick={() => void logout()} disabled={busy}>Log out</button>
      </nav>
      <nav className="workspace-nav" aria-label="Workspace">
        {allowed.map(item => <button key={item} type="button" aria-current={activePage === item ? "page" : undefined} onClick={() => { setApplicationJobId(undefined); setPage(item); }}>
          {labels[item]}
          {item === "notifications" && unread > 0 && <><span className="nav-badge" aria-hidden="true">{unread}</span><span className="visually-hidden">, {unread} unread</span></>}
        </button>)}
      </nav>
      {error && <p role="alert" className="message error">{error}</p>}
      <FeatureBoundary key={`${user.id}:${activePage}`}>
        <Suspense fallback={<main><p role="status">Loading {labels[activePage].toLowerCase()}…</p></main>}>
          {activePage === "notifications"
            ? pages.notifications
              ? <pages.notifications role={user.role ?? "job_seeker"} onNavigate={target => { setApplicationJobId(undefined); setPage(target); }} onUnreadChange={setUnread} />
              : <main><h1>{labels.notifications}</h1><p role="status">This section is being prepared. Please check back soon.</p></main>
            : activePage === "recruiterProfile"
            ? <RecruiterProfile />
            : activePage === "recruiter"
            ? pages.recruiter
              ? <pages.recruiter role="recruiter" companyName={user.companyName} />
              : <RecruiterDashboard role="recruiter" companyName={user.companyName} />
            : Feature
              ? activePage === "jobs" && pages.jobs
                ? <pages.jobs onApply={jobId => { setApplicationJobId(jobId); setPage("applications"); }} />
                : activePage === "applications" && pages.applications
                  ? <pages.applications key={applicationJobId ?? "direct"} jobId={applicationJobId} />
                  : <Feature />
              : <main><h1>{labels[activePage]}</h1><p role="status">This section is being prepared. Please check back soon.</p></main>}
        </Suspense>
      </FeatureBoundary>
    </>;
  }

  return <main className="auth-page">
    <header className="hero">
      <div>
        <span className="eyebrow">CAREERCONNECT</span>
        <h1>{mode === "login" ? "Welcome back." : "Start your next chapter."}</h1>
        <p>Your profile and resumes, in one place.</p>
      </div>
    </header>
    <form className="card auth-card" onSubmit={event => void submit(event)} key={mode}>
      <h2>{mode === "login" ? "Log in" : "Create an account"}</h2>
      {error && <p role="alert" className="message error">{error}</p>}
      {mode === "register" && <label>Full name<input name="fullName" autoComplete="name" required minLength={2} maxLength={80} /></label>}
      <label>Email
        <input name="email" type="email" autoComplete="username" required maxLength={254} />
      </label>
      <div className="password-control">
        <label htmlFor="auth-password">Password</label>
        <span className="password-field">
          <input
            id="auth-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={event => { setPassword(event.target.value); setError(""); }}
          />
          <button
            className="password-visibility"
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(current => !current)}
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.2 9.5 7-.4 1.1-1.2 2.3-2.3 3.3M6.2 6.2C3.9 7.7 2.8 9.8 2.5 12c1 2.8 4.5 7 9.5 7 1.5 0 2.8-.4 4-1" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12C3.5 9.2 7 5 12 5s8.5 4.2 9.5 7c-1 2.8-4.5 7-9.5 7S3.5 14.8 2.5 12z" /><circle cx="12" cy="12" r="3" /></svg>
            )}
          </button>
        </span>
      </div>
      {mode === "register" && (
        <ul className="password-requirements" aria-label="Password requirements" aria-live="polite">
          {passwordRequirements.map(requirement => (
            <li className={requirement.valid ? "valid" : ""} key={requirement.label}>
              <span aria-hidden="true">{requirement.valid ? "✓" : "○"}</span>{requirement.label}
            </li>
          ))}
        </ul>
      )}
      <button className="primary" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
      <button className="auth-switch" type="button" disabled={busy} onClick={() => {
        setMode(mode === "login" ? "register" : "login");
        setPassword("");
        setShowPassword(false);
        setError("");
      }}>{mode === "login" ? "New here? Create an account" : "Already registered? Log in"}</button>
    </form>
  </main>;
}
