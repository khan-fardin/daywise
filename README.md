# A Big Calendar

A Big Calendar is a calendar-led planning product for people who want to turn long-term goals into realistic work they can do over the year, month, week, and day. The calendar is the main view; planning and reflection are built around it.

## How planning is meant to work

```text
Big goal
└── Monthly or weekly milestone
    └── Dated daily actions
        └── Optional time blocks (planned, not tracked activity)
```

People can keep more than one goal, choose what to focus on, and adjust plans as real life changes. Missed tasks are a reason to review or adapt a plan, not a score of personal worth. A Big Calendar does not promise a perfect or fully automated schedule.

## What works today

- A year-at-a-glance calendar with month and day pages, including supported years 2025–2031.
- Bangladesh government holiday data for 2026 and 2027. Years without published data in the project do not show guessed government holidays.
- English and Bangla interface copy.
- Public pages for About, How it works, FAQs, Contact, and the planning journal, including an Eisenhower Matrix guide.
- A local planning page where people can add big goals, monthly or weekly milestones, and actions assigned to dates.
- Month views mark and preview dated goals/actions and list monthly or weekly milestones. Day views show due goals and daily work, let users add tasks to goals, and let users mark actions complete.
- Email/password sign-up and sign-in through Neon Auth.

### Current limits

- My Plan saves locally first. When a signed-in user opens My Plan, existing browser goals merge into their account automatically; goals, milestones, actions, and completion state sync in the background.
- Sync uses account-scoped Neon Postgres storage, version checks for concurrent updates, offline local copies, retry when connectivity returns, and visible sync status. Signing in from the plan page returns to the plan to start syncing.
- Notifications, time logging, capacity-aware scheduling, and planning reviews are future work.
- The account page currently confirms the signed-in identity and links back to My Plan.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | 2027 year calendar and product introduction |
| `/2027` | Legacy 2027 year route |
| `/calendar/[year]` | Year calendar for 2025–2031 |
| `/calendar/[year]/[month]` | Month view |
| `/calendar/[year]/[month]/[day]` | Day view |
| `/plan` | Local-first goals, milestones, dated actions, and account sync |
| `/auth` | Create an account or sign in with Neon Auth |
| `/account` | Signed-in account details |
| `/blog` | Planning journal and guides |

## Technology

- Next.js 16 App Router with Cache Components
- React 19 and TypeScript
- Custom responsive CSS with Tailwind CSS 4 available
- Neon Postgres through `@neondatabase/serverless`
- Neon Auth (Managed Better Auth) through `@neon/auth`

## Run locally

Use the Node.js version supported by the installed Next.js release.

```bash
npm ci
npm run dev
```

Open the local URL printed by Next.js. To build and run the production version:

```bash
npm run lint
npm run build
npm run start
```

### Environment configuration

Create `.env.local` in the project root. Keep real credentials out of source control.

| Variable | Use |
| --- | --- |
| `DATABASE_URL` | Pooled Neon connection used by application queries |
| `NEON_AUTH_BASE_URL` | Neon Auth endpoint for the linked branch |
| `NEON_AUTH_COOKIE_SECRET` | Secret used to secure Neon Auth cookies |
| `SITE_URL` or `NEXT_PUBLIC_SITE_URL` | Public site origin used to build canonical and social metadata |

`DATABASE_URL_UNPOOLED`, `NEON_AUTH_JWKS_URL`, and other `NEON_*` values may also be supplied by the Neon CLI. Do not commit `.env.local` or print its values in logs.

Neon service configuration lives in [`neon.ts`](./neon.ts). The database health route at `/api/health/database` checks connectivity without returning credentials.

## Local plan storage

The current plan is saved under the browser key `daywise-local-plan-v1`. That key is retained for compatibility with plans already saved in this browser. The stored document has a schema version so future changes can migrate old local plans. Clearing site data in the browser removes the local copy.

Opening `/plan` while signed in merges the browser plan with the authenticated account plan. Independent goals, milestones, and actions combine by stable IDs; completed actions remain complete, and goal deletions are retained as tombstones. Version checks retry simultaneous edits. The browser copy remains available offline and sync resumes after connectivity returns or the page becomes visible. Local backups are kept separately when switching accounts.

Account plans are stored in the `app_user_plans` table. Apply the migration with `npm run db:migrate` after setting `DATABASE_URL_UNPOOLED` (preferred for migrations) or `DATABASE_URL` in `.env.local`. The migration creates one JSONB plan document per authenticated user. The API derives ownership from the server-side Neon Auth session; client requests cannot choose a user ID.

## Product direction

Build complete planning loops in stages:

1. Add user-controlled weekly, monthly, and yearly reviews.
2. Add capacity-aware planning, time logs, and optional time blocks.
3. Add reminders with opt-in browser push and email, plus calendar export where useful.

Reminder channels must respect user settings. Browser push cannot be forced when someone blocks notifications; email and calendar reminders can be offered as opt-in alternatives.

## Design and implementation principles

- Preserve the existing calendar-first design and hero composition.
- Keep the main calendar easy to browse across supported years and devices.
- Break large goals into editable milestones and dated actions; do not fill every day automatically.
- Treat completed tasks, scheduled time, and actual time logs as different records.
- Keep user data private, scope future cloud records to the signed-in user, and never imply a feature works before it is wired end to end.
- Use time-management methods as flexible tools, with honest explanations of their limits.
- Support English and natural Bangla copy.

## Project documents

- [`project-context.md`](./project-context.md) — product vision, audience, journey, and principles.
- [`architecture.md`](./architecture.md) — target architecture, domain concepts, data boundaries, and roadmap.
- [`decision-log.md`](./decision-log.md) — verified repository state and implementation decisions.
