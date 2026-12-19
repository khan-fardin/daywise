# A Big Calendar — Project Progress and Handoff

**Report date:** 19 December 2026 (Asia/Dhaka)  
**Repository state described:** the current working tree, including the local-first plan sync and calendar task views.  
**Purpose:** give the next developer or product collaborator an end-to-end account of what this project is, what currently works, how data flows, what remains, and what constraints should guide further work.

## 1. Executive summary

A Big Calendar is a Bangladesh-focused, calendar-led planning product. Its aim is to help people connect meaningful longer-term goals with realistic monthly or weekly milestones and dated daily actions. The calendar is the primary surface: a user can browse the year, open a month, and open a day. The site also contains explanatory pages and planning articles.

The repository has a polished bilingual website, calendar routes for 2025–2031, official holiday data for 2026 and 2027, email/password authentication through Neon Auth, a local-first goal planner, account-owned plan storage in Neon Postgres, and calendar month/day views that show dated plan items. The existing plan model is **schema version 2**, not the proposed schema version 3. There is no `plan-selectors.ts`, no `plan-actions.ts`, and no configured automated test suite at the time of this report.

The planner remains an early vertical slice. It can capture goals, monthly/weekly milestones, and actions. It does not yet provide a complete CRUD experience for every item, estimate-based capacity planning, time logs, reviews, notifications, or robust conflict resolution at individual-record level.

## 2. Product purpose and audience

### Mission

Help people use their time intentionally and make steady progress toward goals. The long-term product should combine goal planning, practical time-management methods, execution, and reflection. It should act more like an explainable planning advisor than a static calendar or a tool that dictates a perfect schedule.

### Intended audience

- Students planning coursework, exams, and skill development.
- Professionals managing work and career goals.
- Job seekers, freelancers, and entrepreneurs.
- People working on personal projects or routines.
- Bangladesh-based digital users who want to live with more direction and structure.

The product should remain useful across occupations and life situations. It must leave room for rest, family, care, and changing circumstances.

### Product values

- Realistic plans over idealized, overfilled schedules.
- Progress and learning over productivity scores or guilt.
- User control over silent automation.
- Clear explanations about methods and their limitations.
- Privacy for personal goals, tasks, and reflections.
- English and natural Bangla support.

The product is no longer an ecommerce storefront for physical calendars. The calendar is the planning interface for a digital product.

## 3. Current user journey

1. A visitor browses the Bangladesh calendar by year and month, then opens a date.
2. A person may start a personal plan without an account; it is saved locally in that browser.
3. The person adds a goal with a title, optional outcome, horizon, and target date.
4. The person breaks the goal into monthly or weekly milestones.
5. The person adds dated actions under milestones, marks them done, or adds a dated action from a calendar day page.
6. Goal dates, actions, and milestone periods appear on the relevant month view; a day view shows that date’s goal deadline and actions.
7. After sign-in, the planner merges the browser plan with that authenticated account’s stored plan and syncs later edits. The browser copy remains available for offline use.

This is not yet a full planning loop: availability, estimates, capacity, actual time use, and review workflows have not been implemented.

## 4. Current site map

| Route | Current role |
| --- | --- |
| `/` | 2027 calendar-led homepage and product introduction |
| `/2027` | Legacy 2027 year route and month index |
| `/calendar/[year]` | Year calendar for supported years 2025–2031 |
| `/calendar/[year]/[month]` | Month grid, holidays, personal plan items, and month milestones |
| `/calendar/[year]/[month]/[day]` | Day view, holiday information, daily plan items, and add/complete action controls |
| `/plan` | Goal, milestone, and action planner; account sync starts here when signed in |
| `/auth` | Email/password sign-up and sign-in through Neon Auth |
| `/account` | Signed-in identity and link to the plan; not an admin console |
| `/about`, `/how-it-works`, `/faq`, `/contact` | Public product information and help |
| `/blog` and `/blog/[slug]` | Planning articles, including an Eisenhower Matrix guide |
| `/api/plan-sync` | Authenticated read/write API for the account plan |
| `/api/health/database` | Database connectivity health route; does not return credentials |

## 5. Current planning data model

The shared planning domain is in [`src/domain/planning.ts`](src/domain/planning.ts). It currently exports `LOCAL_PLAN_SCHEMA_VERSION = 2` and these local-first concepts:

```text
LocalPlanDocument (schemaVersion: 2)
└── goals[]
    ├── id, title, outcome, horizon, targetDate
    ├── actions[] (id, title, done, optional targetDate/updatedAt)
    └── milestones[] (optional)
        ├── id, title, period: "month" | "week", periodValue
        └── actions[] (id, title, done, optional targetDate/updatedAt)
```

There is no standalone `Task` type in this local plan schema. “Actions” serve as tasks. Goals do not yet have an `active / paused / done` status, plans do not have `settings.hoursPerDay`, and actions do not have an estimate or quadrant. The legacy weekly-plan types in `planning.ts` are a separate earlier domain slice; do not confuse them with the current `/plan` document.

### Storage and legacy loading

- Browser key: `daywise-local-plan-v1` (keep this key when evolving the schema).
- The planner reads and writes the complete document in browser `localStorage`.
- The current parser accepts either a top-level array of goal-shaped records or an object with `schemaVersion: 2` and `goals`.
- The v1 compatibility path is only that top-level array filtered through the current v2 goal validator; there is no dedicated field-by-field v1 migration.
- Invalid JSON is caught by the store snapshot code so it does not crash rendering. It is treated as an empty plan, however, and a later save could overwrite the unreadable value. Future migrations should preserve/quarantine corrupt data before any write instead of silently treating it as an empty plan.
- Current plan fields and all edits are written locally first. A custom `daywise-plan-change` event keeps same-page components updated; a browser `storage` event covers other tabs.

### Requested schema v3 is future work

A recent proposal described `Plan > Goal > Milestone > Task`, with `hoursPerDay`, goal status, milestone due dates, task dates/estimates/quadrants, and derived selectors. That schema has **not** been implemented. There are no `src/lib/plan-types.ts`, `src/lib/plan-migrate.ts`, `src/lib/plan-selectors.ts`, or `src/lib/plan-actions.ts` files yet. No changes from that paused schema request were made.

Any future v3 migration must account for goal-level actions without a milestone, old monthly/weekly milestone periods, potentially undated legacy actions, and unknown fields. Migration should be idempotent, avoid dropping old data, and protect unreadable local values. It must update the sync API and any shared calendar consumers in the same change so `/plan`, the calendar, and the account document do not disagree about the schema.

## 6. Current `/plan` functionality and limits

The main UI is [`src/components/planning/local-plan.tsx`](src/components/planning/local-plan.tsx), rendered by [`src/app/plan/page.tsx`](src/app/plan/page.tsx).

Currently available:

- Add a goal with required title and optional outcome, horizon, and target date.
- Add a monthly or weekly milestone to a goal.
- Add a date-specific action under a milestone.
- Mark an action done or undone.
- Remove a goal.
- Keep data in the same browser without an account.
- English and Bangla copy, responsive form styling, and local save/sync state text.

Not yet available in the current planner:

- Edit goals, milestones, or actions.
- Delete milestones or individual actions.
- Goal status controls.
- Estimates, task quadrants, and daily hours setting.
- Goal and milestone progress selectors; progress must be derived rather than stored when added.
- A complete undo/recovery experience for deletions or malformed local data.
- Automated unit tests for planner migrations, selectors, or action functions.

The goal’s direct `actions[]` collection is also used for dated work created from the day view; the UI refers to this as goal actions. Milestone actions remain nested beneath their milestone.

## 7. Calendar and holiday coverage

- Supported year routes: 2025–2031.
- Government holiday information exists for 2026 and 2027. Do not infer official holidays for other years.
- 2027 holiday copy cites the Ministry of Public Administration gazette dated 5 November 2026; moon-sighting dates remain subject to confirmation.
- The year/month/day interface supports English and Bangla.
- Month cells preview scheduled item titles on larger screens and show a count; the month sidebar lists goal dates, actions, and monthly/weekly milestones.
- Day pages show goal deadlines and dated actions. Users can add an action to an existing goal and mark it complete. A person without goals is directed to `/plan` first.
- Calendar plan data uses the same `daywise-local-plan-v1` browser document as `/plan` and invokes account sync when signed in.
- Calendar item display is client-side from the browser plan; the pages are not a shared public display of personal plans.

Calendar domain code and route generation live in [`src/domain/calendar.ts`](src/domain/calendar.ts), [`src/components/calendar/calendar-app.tsx`](src/components/calendar/calendar-app.tsx), and the dynamic route files under `src/app/calendar/`.

## 8. Authentication, database, and account sync

### Authentication

- Provider: Neon Auth (Managed Better Auth) using `@neon/auth`.
- Client: [`src/lib/auth/client.ts`](src/lib/auth/client.ts).
- Server: [`src/lib/auth/server.ts`](src/lib/auth/server.ts).
- Email/password form: [`src/components/auth/auth-form.tsx`](src/components/auth/auth-form.tsx).
- Successful sign-in/sign-up returns the user to the plan flow so the plan can sync.
- `/account` confirms identity and links to the planner. There is no admin panel, team management, or marketing console.

### Account-owned plan storage

- Driver: `@neondatabase/serverless` through [`src/lib/db.ts`](src/lib/db.ts).
- Table: `app_user_plans`, created by [`migrations/0001_app_user_plans.sql`](migrations/0001_app_user_plans.sql).
- Storage shape: one JSONB document and version per authenticated user, with `updated_at`.
- API: [`src/app/api/plan-sync/route.ts`](src/app/api/plan-sync/route.ts). It derives owner identity from the server-side Neon Auth session; clients cannot submit a user ID to select an account.
- The migration was applied successfully to the linked Neon database during the account-sync implementation.
- `npm run db:migrate` invokes [`scripts/apply-migration.mjs`](scripts/apply-migration.mjs). It prefers `DATABASE_URL_UNPOOLED`, then falls back to `DATABASE_URL`.

### Sync behavior

- Signed-out plan edits stay local.
- When signed in, opening `/plan` starts a fetch/merge/sync. The calendar planning hook also fetches and syncs so day-page edits can reach the account.
- Local edits are saved before network sync; offline status and reconnection/visibility retries are supported.
- First sync merges goals, milestones, and actions by stable IDs. Goal deletions use tombstones. Action completion uses `updatedAt` to reconcile a newer done/undone toggle.
- Account changes retain local per-account copies so one account’s plan is not intentionally merged into another account’s plan.
- Server writes use an expected plan version; a conflict makes the client refetch and retry.
- Sync status text indicates local, syncing, synced, offline, or error states in the plan UI.

### Sync limits to address

- This is a whole-document JSONB model, not a relational task database or a full revision/audit history.
- Concurrent edits to different records are combined, but same-record conflict policy is a lightweight timestamp/merge strategy and has not been tested with real simultaneous multi-device sessions.
- Goal tombstones are retained; there is not yet a complete tombstone lifecycle or user-facing recovery flow.
- The full signed-in browser flow has not been verified end-to-end in a real browser session in the recent implementation work.
- Keep Neon secrets in `.env.local` and never print or commit them.

## 9. Technology and repository layout

- Next.js 16.4.2 App Router, with Cache Components enabled.
- React 19.3.0, TypeScript 5.
- Custom global CSS and Tailwind CSS 4 tooling.
- Neon Postgres and Neon Auth.
- No ORM is currently used for the plan JSON document.
- No test runner is currently configured; `package.json` has `lint`, build, start, dev, and database migration scripts, but no `test` script.

Important paths:

```text
src/app/                         Routes and route handlers
src/components/calendar/         Calendar shell and year/month/day views
src/components/planning/         Local planner and calendar plan adapter
src/components/auth/             Authentication form and sign-out control
src/components/site/             Marketing pages, FAQ, reveal effects
src/domain/calendar.ts           Calendar dates and holiday data
src/domain/planning.ts           Planning and legacy weekly-plan types/selectors
src/lib/auth/                    Neon Auth client/server setup
src/lib/db.ts                    Neon Postgres HTTP client
migrations/                      Database migration SQL
scripts/                         Migration runner
README.md                        Project run/setup/reference guide
project-context.md               Product vision and audience
architecture.md                  Target architecture and engineering rules
decision-log.md                  Historical decisions; some entries are stale
```

## 10. Design, language, SEO, and accessibility

- Preserve the existing calendar-first visual system and homepage hero. Do not replace the site with a generic productivity dashboard.
- Shared brand logo is in `src/components/brand/brand-logo.tsx`; standalone logo/icon assets include `public/logo.svg`, `src/app/icon.svg`, `src/app/favicon.ico`, and `src/app/apple-icon.png`.
- English/Bangla selection is stored in browser storage and propagated through a custom locale event. New user-facing copy should be supplied in both languages.
- Page metadata helpers live in `src/lib/seo.ts`; route metadata exists across public and calendar pages.
- The site includes skip links, labels, focus styles, and reduced-motion handling. Continue to use semantic forms, visible validation, and accessible controls.
- Responsive styles are mainly in `src/app/globals.css`. A previous requested viewport audit covered 320, 375, 430, 768, 1024, and 1440px, but this handoff does not claim a current live-browser visual pass at each size.

## 11. Current known issues and verification history

- A recent `npm run lint` passed.
- `npx tsc --noEmit` passed after sync/calendar integration.
- `git diff --check` passed; Git prints line-ending notices for LF-to-CRLF conversion on some edited files.
- `npm run build` completed successfully after retrying Next.js’s prescribed security-advisory prompt. The installed Next.js 16.4.2 release reports a known security vulnerability and recommends an upgrade.
- Build output also includes a Neon Auth prerender cookie warning for `/account` during prerender. The route is still generated as dynamic, but the warning should be investigated.
- The Neon plan-table migration ran successfully. No end-to-end signed-in user sync test or real-browser visual inspection has been completed.
- No automated tests are currently present. Do not state test coverage exists until a runner and tests are added and run.
- `decision-log.md` contains historical entries that say account sync is not implemented, which is now stale. Treat current source code and this report as the newer status, and update the decision log when doing a docs cleanup.

## 12. Product capabilities not yet built

- The requested editable goal/milestone/task system across all levels.
- Schema v3 (`Plan > Goal > Milestone > Task`), date/estimate/quadrant types, and `hoursPerDay` setting.
- Pure plan mutation helpers and pure selectors for date/week loads, capacity, overload, progress, and tasks without estimates.
- Migration tests for realistic v1/v2 documents, idempotent v3 input, corrupt data, and unknown-field preservation.
- A test framework and `npm test` command.
- Calendar week view and the user-requested 52-week execution workflow.
- Time tracking (actual logs separate from planned estimates), weekly/monthly reviews, and controlled plan adjustment.
- Eisenhower Matrix as an interactive prioritization flow; the current guide is informational content.
- Capacity-aware suggestions, time blocks, recurrence, focus timers, and routines.
- User-configurable notifications. Browser notifications cannot be delivered if disabled; email/push alternatives require opt-in infrastructure and product decisions.
- Public/deployment browser testing, Lighthouse/PageSpeed measurements, and multi-device sync acceptance testing.
- Admin panel. Current account needs are limited to sign-in and personal plan access; no product-control or marketing operations have been implemented.

## 13. Recommended next development sequence

1. Reconcile and document the planning model before adding more UI. The prior proposed v3 schema is not in the repository; make a deliberate migration plan for optional or missing legacy action dates, old month/week milestones, account JSON documents, and unknown fields.
2. Add a pure migration layer with idempotency and corruption safety, keeping `daywise-local-plan-v1` as the browser storage key.
3. Add pure selectors and mutation helpers, with tests for migration and calculations. Derive progress; do not store it as a second source of truth.
4. Adapt `/plan` with a focused add/edit/delete/complete interaction at each hierarchy level while preserving its visual system and bilingual copy.
5. Update the sync API, browser adapter, and database document validation in the same schema change. Confirm old account documents can still be migrated without dropping fields.
6. Verify local persistence, signed-in sync, conflict behavior, deletion behavior, and cross-tab updates in a real browser.
7. Continue to planning reviews, capacity/time accounting, and reminders only after the goal-to-task execution loop is dependable.

## 14. Local development and configuration

```bash
npm ci
npm run dev
npm run lint
npm run build
```

For the database migration, provide `DATABASE_URL_UNPOOLED` (preferred) or `DATABASE_URL` in `.env.local` and run:

```bash
npm run db:migrate
```

Important environment variables are `DATABASE_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, and optionally `SITE_URL` or `NEXT_PUBLIC_SITE_URL`. Neon may also provide `DATABASE_URL_UNPOOLED` and `NEON_AUTH_JWKS_URL`. Never include secret values in this report, logs, commits, screenshots, or support requests.

## 15. Source documents

- [`README.md`](README.md): concise product description, routes, environment setup, and current feature behavior.
- [`project-context.md`](project-context.md): audience, purpose, user journey, and product principles.
- [`architecture.md`](architecture.md): target architecture, data boundaries, privacy rules, testing strategy, and roadmap.
- [`decision-log.md`](decision-log.md): implementation history; some persistence status entries need reconciliation with current code.

