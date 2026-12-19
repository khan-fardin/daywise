# Decision log

## 2026-12-18 — A Big Calendar and the first planning hierarchy

### Verified repository state

- The public product name is A Big Calendar. Existing `daywise-*` CSS names and browser storage keys remain internal identifiers so saved browser plans continue to load.
- Neon Auth supports account sign-in, and Neon Postgres is connected. The account page authenticates a user but does not yet store or sync planning data.
- The plan page stores data in browser `localStorage`.

### Implemented in this slice

- Replaced visible Daywise branding with A Big Calendar across site content, account/auth pages, and metadata.
- Started the planning hierarchy: a big goal can contain monthly or weekly milestones, each with date-specific actions.
- Preserved legacy browser-saved goals and their existing actions while adding milestone support.

### Persistence decision

- Keep planning useful without an account and save locally first.
- Account sync is opt-in. The first sync must merge the browser plan with the account plan deliberately; later changes can sync automatically across devices.
- Cloud sync and reminders are not implemented yet. Do not imply that account sign-in currently syncs plans.

## 2026-11-28 — Repository audit and first planning slice

### Verified repository state

- Next.js 16.4.2 App Router with the application under `src/app`.
- React 19.3.0 and TypeScript 5.
- Styling uses the existing global stylesheet, custom CSS, and Tailwind CSS 4.
- The repository has one application page and no authentication, database, ORM, API, or calendar integration dependencies.
- The existing page provides a complete visual foundation: a calendar preview, responsive layout, and English/Bangla language toggle. The product is branded A Big Calendar.

### Implemented

- Reused the existing landing-page design for an initial goal-capture flow.
- A goal stores its title, optional target date, and planned weekly hours.
- Users can create, edit, and remove goals in English or Bangla.

### Current persistence decision

- Store goals in browser `localStorage` for this first front-end slice because the repository has no persistence service or user account system.
- Treat this as device-local prototype data. It is not synchronized, backed up, or scoped to an authenticated user.
- Keep scheduling calculations, account support, and database persistence out of this slice; decide those when the corresponding roadmap work begins.

### Next roadmap work at that point

1. Add goal outcomes and milestones with deterministic validation.
2. Add availability and fixed commitments before drafting a weekly plan.
3. Generate an editable plan using available capacity, then add time measurement and reviews.

## 2026-11-28 — Milestones and weekly capacity

### Implemented

- Added a typed planning domain model with tolerant loading for goals saved before milestones existed.
- Goals can now include ordered milestones with optional dates. A milestone cannot be dated after its goal, and dated milestones must stay chronological.
- Added a weekly availability setting that asks users to account for work, study, care, and other fixed commitments.
- Compare planned hours across goals with the user's available weekly hours and show a warning when the plan exceeds that capacity. The app does not silently reschedule or reduce goals.
- Kept milestones, goals, and availability in browser `localStorage`; no server-side persistence or account support exists yet.

### Next roadmap work at that point

1. Introduce planning periods and actionable tasks connected to milestones.
2. Draft a weekly plan within available capacity, preserve buffer time, and ask the user to review it before saving.
3. Add time measurement and weekly review after the planning loop works end to end.

## 2026-11-28 — Editable weekly plans

### Implemented

- Added date-only weekly plans that begin on Monday and contain user-authored tasks.
- Tasks can optionally link to a goal and one of its milestones, include an estimated duration, and be assigned to a day in the selected week.
- Validate task dates against the selected week and linked goal/milestone dates. New task estimates must fit both weekly availability and the assigned goal's weekly allocation.
- Keep tasks editable, removable, and markable complete. Completion is a planning status only; it is not a time log or proof of actual duration.
- Preserve older plans when users switch weeks. If a goal or milestone is removed, keep related tasks and clear the broken relationship.
- Continue to store plans in browser `localStorage`; the user creates the plan directly and the app does not auto-schedule tasks.

### Next roadmap work

1. Add manual time logs so actual time remains separate from estimates and completion.
2. Add a weekly review that compares the plan with user-recorded activity and supports user-approved adjustments.
3. Consider recurring tasks, time blocks, and server-side persistence after the review loop is useful.
