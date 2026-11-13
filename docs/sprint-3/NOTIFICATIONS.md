# In-app notifications and reminders (#93, US-11)

Owner: Soudabeh (#93). Coordinates with Maliheh (#94, status changes) and Tudor (#97, integration). In-app only: no email, SMS or external provider.

## Events and recipients

| Event | Recipient | Type | When it is created |
|---|---|---|---|
| New application submitted | Recruiter who owns the posting | `application_received` | Same transaction as the application |
| Status changed to Under Review, Offered, Rejected or Applied | Candidate | `status_changed` | Same transaction as the status-history row |
| Status changed to Interview | Candidate | `interview_invited` | Same transaction as the status-history row |
| Deadline approaching on a posting the seeker chose "Remind me" for | That job seeker | `deadline_reminder` | When their notifications are read (see below) |

The person who made a change is never notified about it. Recruiters only receive notices for their own postings.

## Idempotency

Each notification stores an `eventKey` that identifies its domain event: `application-received:<applicationId>`, `status-event:<statusEventId>`, or `deadline:<jobId>:<deadline>`. The pair `(recipientId, eventKey)` is unique and inserts use `ON CONFLICT DO NOTHING`. Delivering the same event twice therefore never creates a second notification, and a dismissed notification is never recreated.

## Deadline reminders and time zone

- A job seeker opts in per posting with **Remind me before the deadline** on the job details (`PUT /api/jobs/:id/reminder`). This is only available for open postings that have a deadline.
- The reminder becomes due on the deadline day or the day before, by Montreal calendar date (`America/Toronto`, including daylight saving). Its title is computed when the list is read: "Application deadline tomorrow", or "Applications close today" on the deadline day. If the recruiter changes the deadline, the old reminder stops showing and a new one becomes due for the new date.
- It expires at the end of the deadline day, Montreal time.
- It stays hidden or is never created if the seeker turned reminders off, removed the opt-in, already applied, or the posting closed.
- **Scheduling boundary:** reminders are evaluated on demand whenever the user's notification list or unread count is read, so no background job is needed and tests are deterministic. A user who never opens the app gets the reminder the next time they do, as long as the deadline has not passed.

## Preferences

`deadlineReminders` (default on) is the only optional category. Status updates, interview invitations and new-application notices are transactional and always on, so a candidate cannot miss a hiring decision.

## API

All routes need a session and only ever touch the signed-in user's own notifications. Another user's notification id returns 404.

| Method and path | Result |
|---|---|
| `GET /api/notifications?filter=all\|unread` | `{ notifications, unreadCount }`, newest first, up to 50 |
| `GET /api/notifications/unread-count` | `{ unreadCount }` (used for the navigation badge) |
| `PATCH /api/notifications/:id` with `{ read }` | 204 marks read or unread |
| `POST /api/notifications/read-all` | 204 |
| `DELETE /api/notifications/:id` | 204 dismisses permanently |
| `GET`/`PUT /api/notifications/preferences` with `{ deadlineReminders }` | Current preferences |
| `GET`/`PUT`/`DELETE /api/jobs/:id/reminder` | Job seekers only: `{ enabled, deadline }` |

Each notification has `id, type, title, body, applicationId?, jobId?, createdAt, read`. `createdAt` is a UTC ISO string formatted in SQL, so it does not depend on the server's time zone. The UI uses `type` to choose where **Open** goes: My applications, Jobs, or the Recruiter dashboard.

## Database

Migration `20261113010000_in_app_notifications` adds three tables: `Notification` (with a type CHECK and the unique event key), `NotificationPreference`, and `JobReminder`. All cascade when their user, posting or application is deleted. `prisma migrate diff` against a migrated database reports no drift from `schema.prisma`.

## Seeded example

`npm run db:seed` gives the QA internship a deadline of tomorrow and opts the synthetic job seeker into its reminder. Sign in as the seeded job seeker: the Notifications tab shows the reminder and the unread badge. To see the other types, apply to a job as the job seeker (the recruiter gets a notice), then change that application to Interview as the recruiter (the job seeker gets an invitation).

## Tests

- Server, `server/test/notifications.test.ts`: recipient mapping for each event, Interview mapping, idempotent re-delivery, cross-account 404s, read/unread, mark all read, permanent dismissal, persistence across restart, the reminder window across the Montreal date boundary, "closes today", expiry, and the preference, opt-out, applied and closed cases.
- Client: `NotificationsPage.test.tsx`, plus the notifications cases in `Navigation.test.tsx` and `JobsPage.test.tsx`.
