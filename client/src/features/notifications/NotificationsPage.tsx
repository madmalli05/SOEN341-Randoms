import { useEffect, useState } from "react";
import type { UserRole } from "../../api";
import { notificationsApi, targetFor, type Notice, type NoticeTarget, type Preferences } from "./api";
import "./notifications.css";

const timeLabel = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const openLabel: Record<NoticeTarget, string> = { applications: "Open my applications", jobs: "Open jobs", recruiter: "Open recruiter dashboard" };

/** Sprint 3 #93: the signed-in user's notifications, read state, dismissal and reminder preference. */
export function NotificationsPage({ role, onNavigate, onUnreadChange }: {
  role: UserRole;
  onNavigate?: (target: NoticeTarget) => void;
  onUnreadChange?: (count: number) => void;
}) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [items, setItems] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [reload, setReload] = useState(0);
  const [preferences, setPreferences] = useState<Preferences | null>(null);

  useEffect(() => {
    let current = true;
    notificationsApi.list(filter)
      .then(result => { if (current) { setItems(result.notifications); setUnread(result.unreadCount); } })
      .catch(problem => { if (current) setError(problem instanceof Error ? problem.message : "Could not load notifications."); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [filter, reload]);

  useEffect(() => { onUnreadChange?.(unread); }, [unread, onUnreadChange]);

  useEffect(() => {
    if (role !== "job_seeker") return;
    notificationsApi.preferences().then(setPreferences).catch(() => setPreferences(null));
  }, [role]);

  /** Show the loading state before the list is fetched again (#114: not inside the effect). */
  const startLoad = () => { setLoading(true); setError(""); };
  const showFilter = (next: "all" | "unread") => { if (next === filter) return; startLoad(); setFilter(next); };
  const refresh = () => { startLoad(); setReload(value => value + 1); };

  const act = async (action: () => Promise<unknown>) => {
    setActionError("");
    try {
      await action();
      refresh();
    } catch (problem) {
      setActionError(problem instanceof Error ? problem.message : "Could not update notifications.");
    }
  };

  const open = async (notice: Notice) => {
    if (!notice.read) await notificationsApi.setRead(notice.id, true).catch(() => undefined);
    onNavigate?.(targetFor(notice));
  };

  return <main className="notifications-page">
    <header className="hero"><div><span className="eyebrow">STAY ON TOP OF YOUR SEARCH</span><h1>Notifications</h1>
      <p>{role === "recruiter" ? "New applications to your postings." : "Application updates, interview invitations and deadline reminders."}</p></div></header>

    <section className="card notifications-controls" aria-label="Notification controls">
      <div role="group" aria-label="Show">
        <button type="button" aria-pressed={filter === "all"} onClick={() => showFilter("all")}>All</button>
        <button type="button" aria-pressed={filter === "unread"} onClick={() => showFilter("unread")}>Unread ({unread})</button>
      </div>
      <button type="button" disabled={unread === 0} onClick={() => void act(() => notificationsApi.markAllRead())}>Mark all read</button>
    </section>

    {role === "job_seeker" && preferences && <section className="card notifications-preferences" aria-labelledby="notification-preferences">
      <h2 id="notification-preferences">Preferences</h2>
      <label className="notifications-toggle">
        <input type="checkbox" checked={preferences.deadlineReminders} onChange={event => void act(async () =>
          setPreferences(await notificationsApi.updatePreferences({ deadlineReminders: event.target.checked })))} />
        Deadline reminders for jobs where I chose "Remind me" (the day before and on the deadline day, Montreal time)
      </label>
      <p className="notifications-note">Application status changes and interview invitations are always shown so you never miss a decision.</p>
    </section>}

    {actionError && <p role="alert" className="message error">{actionError}</p>}
    <section className="card" aria-label="Notification list" aria-busy={loading}>
      {loading ? <p role="status">Loading notifications…</p>
        : error ? <div role="alert"><p>{error}</p><button type="button" onClick={refresh}>Retry</button></div>
        : items.length === 0 ? <p className="notifications-empty">{filter === "unread" ? "No unread notifications." : "You're all caught up. New updates will appear here."}</p>
        : <ul className="notifications-list">{items.map(notice => <li key={notice.id} className={notice.read ? "read" : "unread"}>
          <article aria-label={`${notice.read ? "" : "Unread: "}${notice.title}`}>
            <h3>{!notice.read && <span className="notifications-dot" aria-hidden="true" />}{notice.title}</h3>
            <p>{notice.body}</p>
            <p className="notifications-time"><time dateTime={notice.createdAt}>{timeLabel(notice.createdAt)}</time></p>
            <div className="notifications-actions">
              {onNavigate && <button type="button" onClick={() => void open(notice)}>{openLabel[targetFor(notice)]}</button>}
              <button type="button" onClick={() => void act(() => notificationsApi.setRead(notice.id, !notice.read))}>
                {notice.read ? "Mark unread" : "Mark read"}
              </button>
              <button type="button" aria-label={`Dismiss ${notice.title}`} onClick={() => void act(() => notificationsApi.dismiss(notice.id))}>Dismiss</button>
            </div>
          </article>
        </li>)}</ul>}
    </section>
  </main>;
}
