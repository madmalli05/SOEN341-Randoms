import { FormEvent, useEffect, useState } from "react";
import { ProfileValidationError, recruiterApi, type RecruiterProfileInput } from "./api";

// Sprint 4: recruiter profile form. It edits the three fields the API accepts; the company is shown read-only
// and is never sent, because the server takes it from the account.
const emptyProfile: RecruiterProfileInput = { fullName: "", headline: "", location: "" };

export function RecruiterProfile() {
  const [values, setValues] = useState(emptyProfile);
  const [company, setCompany] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [details, setDetails] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    recruiterApi.getProfile()
      .then(profile => {
        if (!active) return;
        setValues({ fullName: profile.fullName, headline: profile.headline, location: profile.location });
        setCompany(profile.companyName);
      })
      .catch((problem: Error) => { if (active) setLoadError(problem.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reload]);

  const retry = () => {
    setLoading(true);
    setLoadError("");
    setReload(value => value + 1);
  };

  const update = (field: keyof RecruiterProfileInput, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    setError("");
    setDetails([]);
    try {
      const saved = await recruiterApi.updateProfile(values);
      setValues({ fullName: saved.fullName, headline: saved.headline, location: saved.location });
      setCompany(saved.companyName);
      setNotice("Profile saved successfully.");
    } catch (problem) {
      // Typed values stay in the form so the recruiter can correct them.
      setError(problem instanceof Error ? problem.message : "Could not save the profile.");
      if (problem instanceof ProfileValidationError) setDetails(problem.details);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main><p role="status">Loading your profile…</p></main>;
  if (loadError) {
    return <main>
      <p className="message error" role="alert">{loadError}</p>
      <button type="button" onClick={retry}>Retry</button>
    </main>;
  }

  return (
    <main>
      <header className="hero">
        <div>
          <span className="eyebrow">CAREERCONNECT</span>
          <h1>Your recruiter profile</h1>
          <p>Keep your name, headline and location up to date for the candidates you hire.</p>
        </div>
        <div className="avatar" aria-hidden="true">{values.fullName.charAt(0) || "C"}</div>
      </header>

      {notice && <div className="message success" role="status">{notice}</div>}
      {error && <div className="message error" role="alert">
        <p>{error}</p>
        {details.length > 0 && <ul>{details.map(detail => <li key={detail}>{detail}</li>)}</ul>}
      </div>}

      <section className="grid">
        <form className="card" onSubmit={event => void save(event)} noValidate>
          <div className="section-heading"><div><span className="step">01</span><h2>Profile details</h2></div><span className="tag">Recruiter</span></div>
          <label>Full name<input maxLength={80} value={values.fullName} onChange={event => update("fullName", event.target.value)} /></label>
          <label>Professional headline<input maxLength={120} value={values.headline} onChange={event => update("headline", event.target.value)} /></label>
          <label>Location<input maxLength={100} value={values.location} onChange={event => update("location", event.target.value)} /></label>
          <label>Company<input readOnly value={company ?? "Not set"} /><small>Set by your account. It cannot be changed here.</small></label>
          <button className="primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
        </form>
      </section>
    </main>
  );
}
