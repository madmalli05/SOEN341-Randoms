import { useEffect, useRef, useState } from "react";
import type { ResumeRecord } from "../../api";
import { describeRedactions, feedbackApi, type FeedbackPreview, type ResumeFeedback as Feedback } from "./feedbackApi";
import "./resumeFeedback.css";

// US-13: optional AI resume feedback. The user sees the exact redacted text first and must consent to it;
// the uploaded file is never sent or changed.
export function ResumeFeedback({ resumes }: { resumes: ResumeRecord[] }) {
  const [resumeId, setResumeId] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [preview, setPreview] = useState<FeedbackPreview | null>(null);
  const [consent, setConsent] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState<"" | "preview" | "feedback">("");
  const [error, setError] = useState("");
  // Bumped whenever the selected resume version changes, so a late reply for another resume is ignored.
  const request = useRef(0);

  const resume = resumes.find(item => item.id === resumeId);
  const versionId = resume?.currentVersionId ?? "";

  // #114: reset while rendering when the selected resume version changes, instead of in an effect.
  const selection = `${resumeId}:${versionId}`;
  const [shownSelection, setShownSelection] = useState(selection);
  if (shownSelection !== selection) {
    setShownSelection(selection);
    setPreview(null); setConsent(false); setFeedback(null); setBusy(""); setError("");
  }
  if (resumeId && !resume) setResumeId("");

  useEffect(() => {
    request.current++;
  }, [resumeId, versionId]);

  const loadPreview = async () => {
    if (!resume) return;
    const current = ++request.current;
    setBusy("preview"); setError(""); setPreview(null); setConsent(false); setFeedback(null);
    try {
      const value = await feedbackApi.preview(resume.id, versionId);
      if (current === request.current) setPreview(value);
    } catch (problem) {
      if (current === request.current) setError(problem instanceof Error ? problem.message : "Could not prepare the preview.");
    } finally {
      if (current === request.current) setBusy("");
    }
  };

  const requestFeedback = async () => {
    if (!resume || !preview || !consent) return;
    const current = ++request.current;
    setBusy("feedback"); setError(""); setFeedback(null);
    try {
      const value = await feedbackApi.request(resume.id, versionId, preview.digest, targetRole);
      if (current === request.current) setFeedback(value);
    } catch (problem) {
      if (current === request.current) setError(problem instanceof Error ? problem.message : "Could not get feedback. Try again.");
    } finally {
      if (current === request.current) setBusy("");
    }
  };

  const removed = preview ? describeRedactions(preview.removed) : "";

  return (
    <section className="card resume-feedback" aria-labelledby="resume-feedback-title">
      <div className="section-heading">
        <div><span className="step">03</span><h2 id="resume-feedback-title">AI resume feedback</h2></div>
        <span className="tag">Optional</span>
      </div>
      <p>Get suggestions on clarity, impact and relevance. Before anything is sent, you'll see the exact text with your name and contact details removed.</p>

      {resumes.length === 0 ? <p className="empty">Upload a resume to get AI feedback.</p> : <>
        <div className="feedback-fields">
          <label>Resume
            <select value={resumeId} onChange={event => setResumeId(event.target.value)}>
              <option value="">Choose a resume</option>
              {resumes.map(item => <option key={item.id} value={item.id}>{item.originalName}</option>)}
            </select>
          </label>
          <label>Target role (optional)
            <input maxLength={80} value={targetRole} placeholder="e.g. Junior web developer" onChange={event => setTargetRole(event.target.value)} />
          </label>
        </div>
        <button type="button" disabled={!resume || busy !== ""} onClick={() => void loadPreview()}>
          {busy === "preview" ? "Preparing…" : preview ? "Refresh preview" : "Show what will be sent"}
        </button>
      </>}

      {preview && <div className="feedback-preview">
        <h3>Text that will be sent</h3>
        <p>{removed ? `Removed before sending: ${removed}.` : "No contact details were found to remove. Check the text below before you continue."}
          {preview.truncated && " Only the first part of a long resume is sent."}</p>
        <pre tabIndex={0} aria-label="Text that will be sent">{preview.text}</pre>
        <label className="feedback-consent">
          <input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />
          <span>Send this text{targetRole.trim() ? " and my target role" : ""} to {preview.provider} for AI feedback. Requests are processed under Google's terms. My resume file is not sent or changed.</span>
        </label>
        <button type="button" className="primary" disabled={!consent || busy !== ""} onClick={() => void requestFeedback()}>
          {busy === "feedback" ? "Getting feedback…" : feedback ? "Get new feedback" : "Get AI feedback"}
        </button>
      </div>}

      {error && <p className="message error" role="alert">{error}</p>}

      {feedback && <div className="feedback-result" aria-live="polite">
        <p className="feedback-label"><span className="ai-badge">AI-generated</span> {feedback.notice}</p>
        <h3>What works</h3>
        {feedback.strengths.length
          ? <ul>{feedback.strengths.map((item, index) => <li key={index}>{item.point} <q>{item.evidence}</q></li>)}</ul>
          : <p>No specific strengths were returned.</p>}
        <h3>What to improve</h3>
        {feedback.improvements.length
          ? <ol>{feedback.improvements.map((item, index) => <li key={index}>
            <span className="tag">{item.section}</span> <strong>{item.issue}</strong>
            <p>{item.suggestion}</p>
            <p className="feedback-evidence">From your resume: <q>{item.evidence}</q></p>
          </li>)}</ol>
          : <p>No improvements were returned.</p>}
        <button type="button" onClick={() => setFeedback(null)}>Dismiss feedback</button>
      </div>}
    </section>
  );
}
