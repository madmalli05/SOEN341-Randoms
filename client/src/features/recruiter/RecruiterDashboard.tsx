import { useEffect, useRef, useState, type FormEventHandler } from "react";
import type { UserRole } from "../../api";
import { APPLICATION_STATUSES, formatDeadline, noApplicantFilters, recruiterApi, resumeContentUrl, type Applicant, type ApplicantFilters, type ApplicationStatus, type JobInput, type JobPosting } from "./api";
import "./recruiter.css";

const emptyJob: JobInput = {
  title: "",
  description: "",
  location: "",
  category: "",
  workplaceType: "Remote",
  deadline: ""
};

/** Today's date in Montreal, the time zone deadlines are defined in (#91). */
const montrealToday = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const categories = ["Technology", "Engineering", "Design", "Marketing", "Sales", "Operations"];
const isWorkplaceType = (value: string): value is JobInput["workplaceType"] =>
  value === "Remote" || value === "Hybrid" || value === "On-site";
const isApplicationStatus = (value: string): value is ApplicationStatus =>
  APPLICATION_STATUSES.some(status => status === value);

export function RecruiterDashboard({ role, companyName }: { role: UserRole; companyName?: string }) {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [job, setJob] = useState<JobInput>(emptyJob);
  const [editingId, setEditingId] = useState<string | null>(null);
  // The saved deadline of the posting being edited: it may already be past and can be kept unchanged.
  const [savedDeadline, setSavedDeadline] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingPosting, setDeletingPosting] = useState<JobPosting | null>(null);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [applicantsError, setApplicantsError] = useState("");
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [filters, setFilters] = useState<ApplicantFilters>(noApplicantFilters);
  const [applicantsReload, setApplicantsReload] = useState(0);
  const filtersActive = Boolean(filters.status || filters.from || filters.to);
  // Latest posting and filters, read after an async status change so a reply never edits a list the user left.
  const view = useRef({ selectedJob, filters });
  useEffect(() => { view.current = { selectedJob, filters }; }, [selectedJob, filters]);
  const [updatingApplicationId, setUpdatingApplicationId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const companyUnavailable = !companyName?.trim();

  // #114: clear the applicant list while rendering when the query changes, instead of in the effect below.
  const [shownQuery, setShownQuery] = useState({ selectedJob, filters, applicantsReload });
  if (shownQuery.selectedJob !== selectedJob || shownQuery.filters !== filters || shownQuery.applicantsReload !== applicantsReload) {
    setShownQuery({ selectedJob, filters, applicantsReload });
    if (selectedJob) {
      setApplicants([]);
      setApplicantsError("");
      setApplicantsLoading(true);
    }
  }

  useEffect(() => {
    if (role !== "recruiter") return;
    recruiterApi.listJobs()
      .then(setJobs)
      .catch((problem: Error) => setError(problem.message))
      .finally(() => setLoading(false));
  }, [role]);

  // Loads applicants for the selected posting whenever it or the filters change; stale responses are ignored.
  useEffect(() => {
    if (!selectedJob) return;
    let current = true;
    recruiterApi.listApplicants(selectedJob, filters)
      .then(result => {
        if (!current) return;
        setApplicants(result);
        if (!filters.status && !filters.from && !filters.to) {
          setJobs(items => items.map(item => item.id === selectedJob ? { ...item, applicantCount: result.length } : item));
        }
      })
      .catch(problem => { if (current) setApplicantsError(problem instanceof Error ? problem.message : "Could not load applicants."); })
      .finally(() => { if (current) setApplicantsLoading(false); });
    return () => { current = false; };
  }, [selectedJob, filters, applicantsReload]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const closeEditor = () => {
    setModalOpen(false);
    setEditingId(null);
    setJob(emptyJob);
  };

  useEffect(() => {
    if (!modalOpen && !deletingPosting) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        closeEditor();
        setDeletingPosting(null);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [modalOpen, deletingPosting, busy]);

  if (role !== "recruiter") {
    return <main><p role="alert">Recruiter access is required.</p></main>;
  }

  const openCreate = () => {
    if (companyUnavailable) {
      setError("A company name is required before you can create postings. Update this recruiter's account details first.");
      return;
    }
    setJob(emptyJob);
    setEditingId(null);
    setError("");
    setModalOpen(true);
  };


  const submit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      // Postings created before Sprint 3 may have no deadline; only send one when the recruiter set it.
      const { deadline, ...rest } = job;
      const saved = editingId
        ? await recruiterApi.updateJob(editingId, deadline ? job : rest)
        : await recruiterApi.createJob(job);
      setJobs(current => editingId
        ? current.map(item => item.id === saved.id ? { ...saved, applicantCount: item.applicantCount } : item)
        : [{ ...saved, applicantCount: 0 }, ...current]);
      closeEditor();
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
      description: posting.description,
      location: posting.location,
      category: posting.category,
      workplaceType: posting.workplaceType,
      deadline: posting.deadline ?? ""
    });
    setEditingId(posting.id);
    setSavedDeadline(posting.deadline ?? "");
    setNotice("");
    setError("");
    setModalOpen(true);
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

  const confirmDelete = async () => {
    if (!deletingPosting) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await recruiterApi.deleteJob(deletingPosting.id);
      setJobs(current => current.filter(item => item.id !== deletingPosting.id));
      if (selectedJob === deletingPosting.id) {
        setSelectedJob(null);
        setApplicants([]);
        setApplicantsError("");
      }
      setNotice("Posting deleted.");
      setDeletingPosting(null);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not delete the posting.");
    } finally {
      setBusy(false);
    }
  };

  const viewApplicants = (posting: JobPosting) => {
    setSelectedJob(posting.id);
    setFilters(noApplicantFilters);
    setApplicantsReload(value => value + 1);
  };

  const changeApplicantStatus = async (applicant: Applicant, status: ApplicationStatus) => {
    const jobId = selectedJob;
    setUpdatingApplicationId(applicant.id);
    setStatusError("");
    try {
      const updated = await recruiterApi.updateApplicationStatus(applicant.id, status);
      if (view.current.selectedJob === jobId) {
        const activeStatus = view.current.filters.status;
        setApplicants(current => current
          .map(item => item.id === applicant.id ? { ...item, status: updated.status, history: updated.history } : item)
          // An applicant that no longer matches the status filter leaves the filtered list.
          .filter(item => !activeStatus || item.status === activeStatus));
      }
      setJobs(current => current.map(item => item.id === jobId && item.statusCounts
        ? { ...item, statusCounts: { ...item.statusCounts, [applicant.status]: item.statusCounts[applicant.status] - 1, [updated.status]: item.statusCounts[updated.status] + 1 } }
        : item));
    } catch (problem) {
      setStatusError(problem instanceof Error ? problem.message : "Could not update the application status.");
    } finally {
      setUpdatingApplicationId(null);
    }
  };

  const copyJobLink = async (posting: JobPosting) => {
    const link = new URL(`/api/jobs/${encodeURIComponent(posting.id)}`, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(link);
      setNotice("Job link copied.");
    } catch {
      setError("Could not copy the job link. Check clipboard permissions and try again.");
    }
  };

  const selectedPosting = jobs.find(item => item.id === selectedJob);

  return (
    <main className="recruiter-dashboard">
      <header className="recruiter-hero">
        <span className="eyebrow">CAREERCONNECT · RECRUITER</span>
        <h1>Recruiter dashboard</h1>
        <p>Create and manage your job postings, then review their applicants.</p>
      </header>

      {notice && <p className="recruiter-toast" role="status" aria-live="polite">{notice}</p>}
      {error && !modalOpen && !deletingPosting && <p className="message error" role="alert">{error}</p>}

      <section className="recruiter-layout">
        <section className="card recruiter-postings-panel" aria-labelledby="recruiter-postings-heading">
          <div className="recruiter-panel-header">
            <h2 id="recruiter-postings-heading">
              Your postings <span className="recruiter-total">{jobs.length}</span>
            </h2>
            {jobs.length > 0 && (
              <button className="primary recruiter-new-post" type="button" onClick={openCreate}>
                <span className="plus-icon" aria-hidden="true">+</span> Post a New Job
              </button>
            )}
          </div>

          {loading ? (
            <p role="status">Loading postings…</p>
          ) : jobs.length === 0 ? (
            <div className="recruiter-empty-postings">
              <span className="recruiter-empty-icon" aria-hidden="true">✦</span>
              <h3>You have no postings yet</h3>
              <p>Create your first job posting to start discovering qualified applicants.</p>
              <button className="primary recruiter-empty-cta" type="button" onClick={openCreate}>
                + Create your first posting
              </button>
            </div>
          ) : (
            <div className="recruiter-postings">
              {jobs.map(posting => (
                <article className={`recruiter-posting${selectedJob === posting.id ? " selected" : ""}`} key={posting.id}>
                  <div className="recruiter-posting-info">
                    <h3>{posting.title}</h3>
                    <p>{posting.companyName} · {posting.location}</p>
                    <p className="recruiter-posting-meta">{posting.category} · {posting.workplaceType}</p>
                    <p className="recruiter-posted-date">
                      Posted {new Date(posting.createdAt).toLocaleDateString()}
                      {posting.deadline && <> · Apply by {formatDeadline(posting.deadline)}</>}
                    </p>
                    <div className="recruiter-badges">
                      <span className={`recruiter-status ${posting.status}`}>{posting.status === "active" ? "Active" : "Closed"}</span>
                      {posting.status === "active" && !posting.acceptingApplications &&
                        <span className="recruiter-status deadline-passed">Deadline passed</span>}
                      <span className="recruiter-applicant-count">{posting.applicantCount} {posting.applicantCount === 1 ? "applicant" : "applicants"}</span>
                    </div>
                    {posting.statusCounts && posting.applicantCount > 0 && (
                      <ul className="recruiter-status-counts" aria-label={`Applicants by status for ${posting.title}`}>
                        {APPLICATION_STATUSES.filter(status => posting.statusCounts![status] > 0).map(status =>
                          <li key={status}>{status}: {posting.statusCounts![status]}</li>)}
                      </ul>
                    )}
                  </div>
                  <div className="recruiter-actions">
                    <button className="recruiter-view-applicants" type="button" disabled={busy} onClick={() => viewApplicants(posting)}>View applicants</button>
                    <button className="recruiter-edit" type="button" disabled={busy} onClick={() => edit(posting)}>Edit</button>
                    <details className="recruiter-options">
                      <summary aria-label={`Options for ${posting.title}`} title="Posting options">···</summary>
                      <button type="button" disabled={busy} onClick={event => {
                        const menu = event.currentTarget.closest("details");
                        if (menu) menu.open = false;
                        void changeStatus(posting);
                      }}>
                        {posting.status === "active" ? "Close posting" : "Reopen posting"}
                      </button>
                      <button className="recruiter-delete-posting" type="button" disabled={busy} onClick={event => {
                        const menu = event.currentTarget.closest("details");
                        if (menu) menu.open = false;
                        setDeletingPosting(posting);
                      }}>Delete posting</button>
                    </details>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="card recruiter-applicants" aria-labelledby="applicants-heading">
          <h2 id="applicants-heading">{selectedPosting ? `Applicants for ${selectedPosting.title}` : "Applicants"}</h2>
          {!selectedPosting ? (
            <div className="recruiter-detail-prompt">
              <span className="recruiter-empty-icon" aria-hidden="true">📋</span>
              <p>Select a job posting from the left to review its candidate pipeline.</p>
            </div>
          ) : (
            <>
            <form className="recruiter-applicant-filters" aria-label="Filter applicants" onSubmit={event => event.preventDefault()}>
              <label>Status
                <select value={filters.status} onChange={event => {
                  const value = event.target.value;
                  setFilters({ ...filters, status: value === "" || isApplicationStatus(value) ? value : "" });
                }}>
                  <option value="">All statuses</option>
                  {APPLICATION_STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <label>Submitted from
                <input type="date" value={filters.from} max={filters.to || undefined} onChange={event => setFilters({ ...filters, from: event.target.value })} />
              </label>
              <label>Submitted to
                <input type="date" value={filters.to} min={filters.from || undefined} onChange={event => setFilters({ ...filters, to: event.target.value })} />
              </label>
              <button type="button" disabled={!filtersActive} onClick={() => setFilters(noApplicantFilters)}>Clear filters</button>
              <small>Dates are Montreal calendar days.</small>
            </form>
          {applicantsLoading ? (
            <p role="status">Loading applicants…</p>
          ) : applicantsError ? (
            <div role="alert"><p>{applicantsError}</p><button type="button" onClick={() => setApplicantsReload(value => value + 1)}>Retry</button></div>
          ) : applicants.length === 0 && filtersActive ? (
            <div className="recruiter-empty-applicants">
              <h3>No applicants match these filters</h3>
              <button type="button" onClick={() => setFilters(noApplicantFilters)}>Clear filters</button>
            </div>
          ) : applicants.length === 0 ? (
            <div className="recruiter-empty-applicants">
              <span className="recruiter-empty-icon" aria-hidden="true">✦</span>
              <h3>No candidates have applied yet</h3>
              <p>Share this posting to let candidates know about the opportunity.</p>
              <button className="recruiter-copy-link" type="button" onClick={() => void copyJobLink(selectedPosting)}>Copy Job Link</button>
            </div>
          ) : (
            <>
              {statusError && <p role="alert">{statusError}</p>}
              {applicants.map(applicant => (
                <article className="recruiter-applicant" key={applicant.id}>
                  <div>
                    <h3>{applicant.candidate.fullName}</h3>
                    {applicant.candidate.location && <p>{applicant.candidate.location}</p>}
                    <p><a href={resumeContentUrl(applicant.resume)}>View submitted resume: {applicant.resume.originalName} · version {applicant.resume.versionId}</a></p>
                    <p>Status: {applicant.status} · submitted {new Date(applicant.submittedAt).toLocaleDateString()}</p>
                    {applicant.coverLetter && (
                      <details>
                        <summary>Cover letter</summary>
                        <p className="recruiter-cover-letter">{applicant.coverLetter}</p>
                      </details>
                    )}
                    <label>
                      Application status
                      <select
                        aria-label={`Status for ${applicant.candidate.fullName}`}
                        value={applicant.status}
                        disabled={updatingApplicationId === applicant.id}
                        onChange={event => {
                          if (isApplicationStatus(event.currentTarget.value)) {
                            void changeApplicantStatus(applicant, event.currentTarget.value);
                          }
                        }}
                      >
                        {APPLICATION_STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </label>
                    <details>
                      <summary>Status history</summary>
                      <ol>
                        {applicant.history.map((entry, index) =>
                          <li key={`${entry.changedAt}-${index}`}>{entry.status} · {new Date(entry.changedAt).toLocaleString()}</li>)}
                      </ol>
                    </details>
                  </div>
                </article>
              ))}
            </>
          )}
            </>
          )}
        </section>
      </section>

      {/* Styled Delete Confirmation Modal */}
      {deletingPosting && (
        <div className="recruiter-modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget && !busy) setDeletingPosting(null);
        }}>
          <section className="card recruiter-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="recruiter-delete-heading">
            <h2 id="recruiter-delete-heading">Delete job posting?</h2>
            <p className="recruiter-confirm-text">
              Are you sure you want to permanently delete <strong>"{deletingPosting.title}"</strong>? This cannot be undone. Postings that already have applicants cannot be deleted; close them instead so their applications are kept.
            </p>
            {error && <p className="message error" role="alert">{error}</p>}
            <div className="recruiter-confirm-actions">
              <button className="recruiter-cancel" type="button" disabled={busy} onClick={() => setDeletingPosting(null)}>
                Cancel
              </button>
              <button className="recruiter-delete-confirm-btn" type="button" disabled={busy} onClick={() => void confirmDelete()}>
                {busy ? "Deleting…" : "Delete Posting"}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="recruiter-modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget && !busy) closeEditor();
        }}>
          <section className="card recruiter-editor" role="dialog" aria-modal="true" aria-labelledby="recruiter-editor-heading">
            <button className="recruiter-modal-close" type="button" aria-label="Close form" disabled={busy} onClick={closeEditor}>×</button>
            <h2 id="recruiter-editor-heading">{editingId ? "Edit posting" : "Create a posting"}</h2>
            <p className="recruiter-editor-intro">
              {editingId
                ? "Update the details candidates see on your job listing."
                : "Add clear, accurate details to help the right candidates find your role."}
            </p>
            {error && <p className="message error" role="alert">{error}</p>}
            <form onSubmit={submit}>
              <p className="recruiter-company-source">Company on this posting: <strong>{companyName}</strong></p>
              <div className="recruiter-form-section">
                <h3>Role details</h3>
                <label>Job title
                  <input required minLength={2} maxLength={120} placeholder="e.g. Software Engineer" value={job.title} onChange={event => setJob({ ...job, title: event.target.value })} />
                </label>
                <label>Description
                  <textarea required minLength={10} maxLength={5000} placeholder="Describe the role, responsibilities, and what candidates can expect." value={job.description} onChange={event => setJob({ ...job, description: event.target.value })} />
                  <small className="recruiter-field-hint">A clear overview helps candidates decide whether the role is right for them.</small>
                  <small className="recruiter-character-count">{job.description.length}/5000</small>
                </label>
              </div>
              <div className="recruiter-form-section recruiter-form-location">
                <h3>Location and work setup</h3>
                <label>Location
                  <input required minLength={2} maxLength={120} placeholder="e.g. Montreal, QC" value={job.location} onChange={event => setJob({ ...job, location: event.target.value })} />
                </label>
                <label>Workplace type
                  <select value={job.workplaceType} onChange={event => {
                    if (isWorkplaceType(event.target.value)) setJob({ ...job, workplaceType: event.target.value });
                  }}>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </label>
                <label>Application deadline
                  <input type="date" required={!editingId || Boolean(job.deadline)} min={editingId && job.deadline === savedDeadline ? undefined : montrealToday()} value={job.deadline} onChange={event => setJob({ ...job, deadline: event.target.value })} />
                  <small className="recruiter-field-hint">Applications close at the end of this day, Montreal time.</small>
                </label>
                <label>Category
                  <select required value={job.category} onChange={event => setJob({ ...job, category: event.target.value })}>
                    <option value="" disabled>Select a category</option>
                    {job.category && !categories.includes(job.category) && <option value={job.category}>{job.category}</option>}
                    {categories.map(category => <option key={category} value={category}>{category}</option>)}
                  </select>
                </label>
              </div>
              <div className="recruiter-editor-actions">
                <button className="primary recruiter-form-submit" disabled={busy} type="submit">{busy ? "Saving…" : editingId ? "Save changes" : "Create posting"}</button>
                <button className="recruiter-cancel" type="button" disabled={busy} onClick={closeEditor}>Cancel</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}