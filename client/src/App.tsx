import { FormEvent, useEffect, useState } from "react";
import { api, type Profile, type ResumeRecord } from "./api";

const emptyProfile: Omit<Profile, "updatedAt"> = {
  fullName: "",
  headline: "",
  location: "",
  skills: []
};

const formatBytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default function App() {
  const [profile, setProfile] = useState(emptyProfile);
  const [skillsText, setSkillsText] = useState("");
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api.getProfile(), api.listResumes()])
      .then(([currentProfile, currentResumes]) => {
        setProfile(currentProfile);
        setSkillsText(currentProfile.skills.join(", "));
        setResumes(currentResumes);
      })
      .catch((problem: Error) => setError(problem.message));
  }, []);

  const update = (field: keyof typeof emptyProfile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const skills = skillsText.split(",").map((skill) => skill.trim()).filter(Boolean);
      const saved = await api.updateProfile({ ...profile, skills });
      setProfile(saved);
      setNotice("Profile saved successfully.");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not save the profile.");
    } finally {
      setBusy(false);
    }
  };

  const uploadResume = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const uploaded = await api.uploadResume(file);
      setResumes((current) => [uploaded, ...current]);
      setNotice(`${uploaded.originalName} uploaded successfully.`);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not upload the resume.");
    } finally {
      setBusy(false);
    }
  };

  const deleteResume = async (id: string) => {
    setBusy(true);
    setError("");
    try {
      await api.deleteResume(id);
      setResumes((current) => current.filter((resume) => resume.id !== id));
      setNotice("Resume removed.");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not remove the resume.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <header className="hero">
        <div>
          <span className="eyebrow">CAREERCONNECT</span>
          <h1>Your career profile</h1>
          <p>Keep your information and resumes ready for the opportunities that fit you.</p>
        </div>
        <div className="avatar" aria-hidden="true">{profile.fullName?.charAt(0) || "C"}</div>
      </header>

      {(notice || error) && (
        <div className={error ? "message error" : "message success"} role="status">
          {error || notice}
        </div>
      )}

      <section className="grid">
        <form className="card" onSubmit={saveProfile}>
          <div className="section-heading">
            <div><span className="step">01</span><h2>Profile details</h2></div>
            <span className="tag">Job seeker</span>
          </div>

          <label>Full name<input required minLength={2} value={profile.fullName} onChange={(e) => update("fullName", e.target.value)} /></label>
          <label>Professional headline<input required minLength={2} value={profile.headline} onChange={(e) => update("headline", e.target.value)} /></label>
          <label>Location<input required minLength={2} value={profile.location} onChange={(e) => update("location", e.target.value)} /></label>
          <label>Skills<textarea value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="TypeScript, Git, PostgreSQL" /><small>Separate skills with commas.</small></label>
          <button className="primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
        </form>

        <section className="card">
          <div className="section-heading">
            <div><span className="step">02</span><h2>Resume library</h2></div>
            <span className="tag">PDF or DOCX</span>
          </div>
          <label className="dropzone">
            <strong>Add a resume</strong>
            <span>Choose a file up to 5 MB</span>
            <input aria-label="Resume file" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} onChange={(e) => { void uploadResume(e.target.files?.[0]); e.target.value = ""; }} />
          </label>

          <div className="resume-list">
            {resumes.length === 0 ? <p className="empty">No resumes uploaded yet.</p> : resumes.map((resume) => (
              <article className="resume" key={resume.id}>
                <div className="file-icon">CV</div>
                <div><strong>{resume.originalName}</strong><span>{formatBytes(resume.size)} · {new Date(resume.uploadedAt).toLocaleDateString()}</span></div>
                <button className="delete" type="button" disabled={busy} onClick={() => void deleteResume(resume.id)}>Remove</button>
              </article>
            ))}
          </div>
        </section>
      </section>

      <footer>Sprint 1 prototype · Uses synthetic demo data · Files reset when the server restarts</footer>
    </main>
  );
}
