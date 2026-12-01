import { FormEvent, useEffect, useState } from "react";
import { api, type ResumeRecord } from "../../api";
import { applicationsApi, type Application, type OpenJob } from "./api";
import "./applications.css";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** Everything the page lists: my applications, open jobs and my resumes. */
const fetchLists = () => Promise.all([applicationsApi.list(), applicationsApi.openJobs(), api.listResumes()]);

const statusClass = (status: string) => `status-badge status-${status.toLowerCase().replace(/\s+/g, "-")}`;

/** Apply form + "My applications" view (#42).
 * `jobId` lets the Jobs page (#41) open this page with a job already chosen.
 */
export function ApplicationsPage({ jobId }: { jobId?: string } = {}) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<OpenJob[]>([]);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [selectedJob, setSelectedJob] = useState(jobId ?? "");
  const [selectedResume, setSelectedResume] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const load = async () => {
    const [mine, open, owned] = await fetchLists();
    setApplications(mine);
    setJobs(open);
    setResumes(owned);
  };

  useEffect(() => {
    let active = true;
    fetchLists()
      .then(([mine, open, owned]) => { setApplications(mine); setJobs(open); setResumes(owned); })
      .catch((problem) => { if (active) setError(problem instanceof Error ? problem.message : "Could not load applications."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const appliedJobIds = new Set(applications.map((application) => application.jobId));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const resume = resumes.find((candidate) => candidate.id === selectedResume);
    if (!selectedJob || !resume) { setError("Choose a job and a resume."); return; }
    const coverLetter = String(new FormData(form).get("coverLetter") ?? "").trim();
    setBusy(true);
    setError("");
    setConfirmation("");
    try {
      const result = await applicationsApi.submit(selectedJob, {
        resumeId: resume.id,
        resumeVersionId: resume.currentVersionId,
        ...(coverLetter ? { coverLetter } : {})
      });
      setConfirmation(result.confirmation);
      form.reset();
      setSelectedJob("");
      await load();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not submit the application.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <main><p role="status">Loading applications…</p></main>;

  return <main className="applications-page">
    <section className="card">
      <h2>Apply to a job</h2>
      {error && <p role="alert" className="message error">{error}</p>}
      {confirmation && <p role="status" className="message success">{confirmation}</p>}
      {resumes.length === 0
        ? <p className="empty">Upload a resume in Profile &amp; resumes before applying.</p>
        : <form onSubmit={submit}>
          <label>Job
            <select value={selectedJob} onChange={(event) => setSelectedJob(event.target.value)} required>
              <option value="">Choose a job</option>
              {jobs.map((job) => <option key={job.id} value={job.id} disabled={appliedJobIds.has(job.id)}>
                {job.title} · {job.companyName} · {job.location}{appliedJobIds.has(job.id) ? " (applied)" : ""}
              </option>)}
            </select>
          </label>
          <label>Resume
            <select value={selectedResume} onChange={(event) => setSelectedResume(event.target.value)} required>
              <option value="">Choose a resume</option>
              {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.originalName}</option>)}
            </select>
            <small>The current version of this resume is attached. Replacing it later will not change this application.</small>
          </label>
          <label>Cover letter (optional)<textarea name="coverLetter" maxLength={5000} rows={4} /></label>
          <button className="primary" disabled={busy}>{busy ? "Submitting…" : "Submit application"}</button>
        </form>}
    </section>

    <section className="card">
      <h2>My applications</h2>
      {applications.length === 0
        ? <p className="empty">You have not applied to any jobs yet.</p>
        : <ul className="application-list">
          {applications.map((application) => <li key={application.id} className="application">
            <div className="application-header">
              <div>
                <h3>{application.jobTitle}</h3>
                <p>{application.companyName} · Submitted {formatDate(application.submittedAt)}</p>
                <p>Resume: {application.resume.originalName}</p>
                <p className="application-id">Application ID: {application.id}</p>
              </div>
              <span className={statusClass(application.status)}>{application.status}</span>
            </div>
            <details>
              <summary>Status history</summary>
              <ol aria-label={`Status history for ${application.jobTitle}`}>
                {application.history.map((entry, index) =>
                  <li key={index}><strong>{entry.status}</strong> · {formatDate(entry.changedAt)}</li>)}
              </ol>
            </details>
          </li>)}
        </ul>}
    </section>
  </main>;
}

export default ApplicationsPage;
