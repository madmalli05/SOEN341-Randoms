import { useEffect, useState, type FormEvent } from "react";
import type { UserRole } from "../../api";
import { recruiterApi, resumeContentUrl, type Applicant, type JobInput, type JobPosting } from "./api";
import "./recruiter.css";

const emptyJob: JobInput = {
  title: "",
  companyName: "",
  description: "",
  location: "",
  category: ""
};

export function RecruiterDashboard({ role, companyName }: { role: UserRole; companyName?: string }) {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [job, setJob] = useState<JobInput>(emptyJob);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [applicantsError, setApplicantsError] = useState("");
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (role !== "recruiter") return;
    recruiterApi.listJobs()
      .then(setJobs)
      .catch((problem: Error) => setError(problem.message))
      .finally(() => setLoading(false));
  }, [role]);

  if (role !== "recruiter") {
    return <main><p role="alert">Recruiter access is required.</p></main>;
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const saved = editingId
        ? await recruiterApi.updateJob(editingId, job)
        : await recruiterApi.createJob(job);
      setJobs(current => editingId
        ? current.map(item => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setJob(emptyJob);
      setEditingId(null);
      setNotice(editingId ? "Posting updated." : "Posting created.");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not save the posting.");
    } finally {
      setBusy(false);
    }
  };

  const edit = (posting: JobPosting) => {
    setJob({
      title: posting.title,
      companyName: posting.companyName,
      description: posting.description,
      location: posting.location,
      category: posting.category
    });
    setEditingId(posting.id);
    setNotice("");
    setError("");
  };

  const changeStatus = async (posting: JobPosting) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const saved = await recruiterApi.updateJob(posting.id, {
        status: posting.status === "active" ? "closed" : "active"
      });
      setJobs(current => current.map(item => item.id === saved.id ? saved : item));
      setNotice(saved.status === "closed" ? "Posting closed." : "Posting reopened.");
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not update the posting.");
    } finally {
      setBusy(false);
    }
  };

  const viewApplicants = async (posting: JobPosting) => {
    setSelectedJob(posting.id);
    setApplicants([]);
    setApplicantsError("");
    setApplicantsLoading(true);
    try {
      setApplicants(await recruiterApi.listApplicants(posting.id));
    } catch (problem) {
      setApplicantsError(problem instanceof Error ? problem.message : "Could not load applicants.");
    } finally {
      setApplicantsLoading(false);
    }
  };

  return (
    <main className="recruiter-dashboard">
      <header className="hero">
        <div>
          <span className="eyebrow">CAREERCONNECT · RECRUITER</span>
          <h1>Recruiter dashboard</h1>
          <p>Create and manage your job postings, then review their applicants.</p>
        </div>
      </header>

      {(error || notice) && <p className={error ? "message error" : "message success"} role={error ? "alert" : "status"}>{error || notice}</p>}

      <section className="recruiter-layout">
        <form className="card" onSubmit={event => void submit(event)}>
          <h2>{editingId ? "Edit posting" : "Create a posting"}</h2>
          <label>Title<input required minLength={2} maxLength={120} value={job.title} onChange={event => setJob({ ...job, title: event.target.value })} /></label>
          <label>Company<input required minLength={2} maxLength={120} value={job.companyName} onChange={event => setJob({ ...job, companyName: event.target.value })} /></label>
          <label>Description<textarea required minLength={10} maxLength={5000} value={job.description} onChange={event => setJob({ ...job, description: event.target.value })} /></label>
          <label>Location<input required minLength={2} maxLength={120} value={job.location} onChange={event => setJob({ ...job, location: event.target.value })} /></label>
          <label>Category<input required minLength={2} maxLength={80} value={job.category} onChange={event => setJob({ ...job, category: event.target.value })} /></label>
          <button className="primary" disabled={busy} type="submit">{editingId ? "Save changes" : "Create posting"}</button>
          {editingId && <button className="recruiter-secondary" type="button" onClick={() => { setEditingId(null); setJob(emptyJob); }}>Cancel edit</button>}
        </form>

        <section className="card" aria-labelledby="recruiter-postings-heading">
          <h2 id="recruiter-postings-heading">Your postings</h2>
          {loading ? <p role="status">Loading postings…</p> : jobs.length === 0 ? <p className="empty">You have no postings yet.</p> : (
            <div className="recruiter-postings">
              {jobs.map(posting => (
                <article className="recruiter-posting" key={posting.id}>
                  <div>
                    <h3>{posting.title}</h3>
                    <p>{posting.companyName} · {posting.location} · {posting.category}</p>
                    <span className={`recruiter-status ${posting.status}`}>{posting.status}</span>
                  </div>
                  <div className="recruiter-actions">
                    <button type="button" disabled={busy} onClick={() => edit(posting)}>Edit</button>
                    <button type="button" disabled={busy} onClick={() => void changeStatus(posting)}>{posting.status === "active" ? "Close" : "Reopen"}</button>
                    <button type="button" disabled={busy} onClick={() => void viewApplicants(posting)}>View applicants</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      {selectedJob && (
        <section className="card recruiter-applicants" aria-labelledby="applicants-heading">
          <h2 id="applicants-heading">Applicants for {jobs.find(item => item.id === selectedJob)?.title}</h2>
          {applicantsLoading ? <p role="status">Loading applicants…</p> : applicantsError ? <p role="alert">{applicantsError}</p> : applicants.length === 0 ? <p className="empty">No applicants are available for this posting.</p> : applicants.map(applicant => (
            <article className="recruiter-applicant" key={applicant.id}>
              <div>
                <h3>{applicant.candidate.fullName}</h3>
                {applicant.candidate.location && <p>{applicant.candidate.location}</p>}
                <p><a href={resumeContentUrl(applicant.resume)}>View submitted resume: {applicant.resume.originalName} · version {applicant.resume.versionId}</a></p>
                <p>Status: {applicant.status} · submitted {new Date(applicant.submittedAt).toLocaleDateString()}</p>
              </div>
            </article>
          ))}
        </section>
      )}
      <footer>Posting, application, profile, and resume data are in memory and reset when the server restarts.</footer>
    </main>
  );
}
