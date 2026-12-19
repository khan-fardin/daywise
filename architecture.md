# Architecture — Time Management Advisor

## 1. Purpose and status

This document describes a proposed architecture for evolving the existing Next.js website into a time-management advisor.

It is a target architecture, not a claim about the current repository. Before implementation, inspect the actual codebase, framework version, dependencies, route structure, styling system, data persistence, and authentication. Adapt this proposal to what already exists rather than replacing working code without reason.

**Primary constraint:** the existing design is complete. Preserve its visual system and page composition while adding the new product behavior.

## 2. Architectural goals

- Support goal planning from long-term horizons down to daily actions.
- Keep planning calculations deterministic and testable.
- Separate time tracking, task management, planning, and recommendations into understandable modules.
- Allow AI assistance without making core scheduling dependent on an LLM.
- Support plan revisions and retain enough history to explain changes.
- Protect personal goals, time logs, and reflections.
- Make it possible to introduce features incrementally.

## 3. High-level system

```text
Next.js application
│
├── Presentation layer
│   ├── Existing design system and layouts
│   ├── Dashboard and calendar views
│   ├── Goals and milestones
│   ├── Tasks and prioritization
│   ├── Time tracking and focus
│   └── Reviews and insights
│
├── Application layer
│   ├── Goal use cases
│   ├── Plan generation and revision
│   ├── Task and schedule operations
│   ├── Time-log operations
│   ├── Review workflows
│   └── Advisor orchestration
│
├── Domain layer
│   ├── Goals and milestones
│   ├── Plans and planning periods
│   ├── Tasks and dependencies
│   ├── Availability and time blocks
│   ├── Time logs
│   ├── Routines and recurring processes
│   └── Progress and review rules
│
├── Infrastructure layer
│   ├── Database / persistence
│   ├── Authentication and authorization
│   ├── AI provider adapter (optional)
│   ├── Notifications (later)
│   └── External calendar integrations (later)
│
└── Quality and operations
    ├── Validation
    ├── Logging and error handling
    ├── Unit and integration tests
    └── Monitoring
```

## 4. Recommended application modules

Organize by business capability. The exact folder structure should follow conventions already present in the repository.

Suggested conceptual structure:

```text
src/
  app/
    (public)/
    (app)/
      dashboard/
      goals/
      plans/
      calendar/
      tasks/
      time/
      reviews/
      settings/
    api/
      goals/
      plans/
      tasks/
      time-logs/
      reviews/

  components/
    ui/                  # Existing shared UI components
    layout/              # Existing site shell and navigation
    calendar/
    planning/
    goals/
    tasks/
    time-tracking/
    reviews/
    insights/

  features/
    goals/
    planning/
    tasks/
    time-tracking/
    routines/
    reviews/
    advisor/

  lib/
    auth/
    db/
    validation/
    dates/
    permissions/

  server/
    goals/
    planning/
    tasks/
    time-tracking/
    reviews/
    advisor/

  domain/
    goals/
    planning/
    scheduling/
    prioritization/
    progress/

  types/
```

Do not create duplicate abstractions if the existing project already has an equivalent pattern. Keep server-only code out of client bundles.

## 5. Core domain concepts

### User and preferences
Stores identity references and planning preferences such as time zone, week start, preferred focus-session length, and notification preferences.

### Goal
A desired outcome with a title, description, status, horizon, optional target date, and measurable success criteria.

A user may have multiple goals. The MVP can limit active goals if needed, but the data model should not assume exactly one goal per user.

### Milestone
A measurable checkpoint associated with a goal and a planning period. Milestones connect long-term goals to monthly or quarterly outcomes.

### Planning period
A bounded interval such as year, quarter, month, or week. A plan identifies its period, status, and revision.

### Task
An actionable unit of work. Tasks may be linked to a goal or milestone, estimated, prioritized, scheduled, repeated, completed, deferred, or cancelled.

### Time block
A planned interval on the calendar, associated with a task or activity. A time block is a plan, not proof that the activity occurred.

### Time log
A record of actual time spent. Keep it separate from planned time blocks so the product can compare intention with reality.

### Availability and fixed commitment
Represents when the user is generally available and events that constrain scheduling. Store time zone information and support exceptions.

### Routine and process template
Reusable patterns for recurring activities, including checklists and preferred scheduling rules.

### Review
A user reflection for a day, week, month, or goal. It may include outcomes, blockers, lessons, and approved plan changes.

### Recommendation
An advisor suggestion with its reason, relevant context, evidence label where appropriate, and status (pending, accepted, dismissed, or edited).

## 6. Planning hierarchy and scheduling

Support this relationship:

```text
Goal
  └── Milestones
        └── Planning periods
              └── Tasks
                    └── Optional time blocks

Actual activity
  └── Time logs
        └── Reviews and progress insights
```

Planning should be hierarchical but not rigid. Not every task needs to be assigned to an annual goal, and not every goal needs a year-long horizon.

### Plan generation flow

1. Validate the goal and clarify the desired outcome.
2. Identify dependencies and milestones.
3. Ask for fixed commitments and realistic available capacity.
4. Estimate workload using user input and editable defaults.
5. Distribute milestones across suitable periods.
6. Break the next period into actionable tasks.
7. Schedule tasks only where capacity exists, allowing buffers.
8. Show assumptions and uncertainty.
9. Let the user review and approve the plan.
10. Store the plan revision.

Never fill all available time. Account for breaks, transitions, rest, and unexpected work. Do not promise that an estimate is exact.

### Plan revision

When a user misses a task or changes availability:

- Preserve the original task and plan history.
- Ask or infer the reason only when useful.
- Determine whether to reschedule, reduce scope, split, defer, or remove the task.
- Recalculate affected future periods.
- Show material changes before applying them.
- Avoid moving every missed task automatically into the next day.

## 7. Methodology engine

The methodology engine applies the ten time-management concepts as modular rules and workflows.

| Method | Module responsibility |
|---|---|
| Measure Your Time | Activity categories, time logs, summaries, user-defined effective-time ratio |
| Eisenhower Matrix | Urgency/importance classification and prioritization |
| Time Blocking | Capacity-aware calendar allocation |
| Pomodoro | Optional focus-session timer and break pattern |
| Two-Minute Rule | Suggest immediate completion for small tasks when context permits |
| Morning Routine | User-defined recurring routine |
| Single Source of Action | Central task inbox and Do / Defer / Delegate / Delete workflow |
| Repeatable Processes | Recurrence rules, checklists, and templates |
| Win the Week | Weekly objective and review workflow |
| Scheduled Distraction Time | User-defined leisure / distraction blocks |
| Trident-style planning | Year-at-a-glance and 52-week visualization |

The methodology engine should return structured recommendations. It should not directly mutate user data.

### Evidence handling

Maintain metadata for methodology explanations:

- Method name and description.
- Problem it is intended to address.
- How the product applies it.
- Evidence category (research-backed principle, practical heuristic, or product convention).
- Limitations and situations where it may not fit.
- Source references for claims shown to users.

Do not label every popular productivity rule as scientifically proven.

## 8. Advisor / AI architecture

AI is an optional orchestration and communication layer, not the source of truth for dates, task status, or calculations.

### AI may

- Help users clarify vague goals.
- Ask follow-up questions to understand constraints.
- Explain why a method may be useful.
- Summarize time-use patterns from authorized data.
- Suggest possible changes to a plan.
- Help users reflect on obstacles.
- Convert approved natural-language intentions into structured draft tasks.

### AI must not

- Invent time logs, completion records, or user preferences.
- Silently overwrite goals, deadlines, or schedules.
- Claim guaranteed outcomes.
- Diagnose health or mental-health conditions.
- Treat rest and leisure as wasted time.
- Make unsupported scientific claims.
- Bypass application validation or authorization.

### Safe data flow

```text
User request
  → Authenticate and authorize
  → Load only relevant user-owned context
  → Build a constrained advisor input
  → AI returns structured suggestion
  → Validate suggestion with domain rules
  → Present explanation and proposed changes
  → User approves or edits
  → Application service persists changes
```

Keep provider credentials server-side. Validate all AI output against schemas. Treat AI output as untrusted input.

## 9. Data and persistence

Use the database and data-access approach already established in the repository unless there is a clear reason to change it.

### Local-first planning and account sync

- The no-account mode stores the user's plan in browser storage and remains usable offline.
- After authentication, merge local goals with the account plan by stable record IDs. Keep the local copy and combine non-conflicting records automatically.
- Save locally first, queue work while offline, and sync automatically when online. Keep the local copy as a working cache.
- Show clear states for local save, pending sync, synced, offline, and sync failure. The sign-in flow returns to the planner so it can sync immediately.
- Scope every server read and write to the authenticated user ID obtained from the server-side Neon Auth session. Never accept a user ID from the request body as the access boundary.
- Track record versions or `updated_at` values so edits made on two devices can be reconciled. Preserve completed work and deletion tombstones during merges.

The current planner stores a versioned plan document per authenticated account in `app_user_plans`. Route handlers derive the user ID from the Neon Auth session. Optimistic version checks detect concurrent writes; client merges combine stable IDs, retain completed actions, and preserve goal deletions as tombstones. Detailed relational history and per-record revisions remain future work.

Persistence should support:

- Users and preferences.
- Goals and milestones.
- Planning periods and plan revisions.
- Tasks and task relationships.
- Availability and fixed commitments.
- Planned time blocks.
- Actual time logs.
- Routines and templates.
- Reviews.
- Advisor recommendations and decisions.

Important data rules:

- Every user-owned record must be scoped to its owner.
- Store timestamps consistently and preserve the user's time zone for calendar interpretation.
- Distinguish date-only values from instants in time.
- Validate period boundaries and prevent invalid or overlapping allocations where appropriate.
- Preserve history for meaningful plan revisions.
- Avoid storing unnecessary sensitive reflections in AI logs.

## 10. API and application-service boundaries

Whether implemented as Next.js Route Handlers, Server Actions, or an existing API layer, keep business rules in reusable server-side services.

Suggested service responsibilities:

- `GoalService`: create, update, archive, and validate goals.
- `MilestoneService`: manage milestones and dependencies.
- `PlanningService`: draft, approve, revise, and retrieve plans.
- `SchedulingService`: allocate tasks into available time.
- `TaskService`: capture, prioritize, complete, defer, and repeat tasks.
- `TimeLogService`: record and summarize actual time.
- `ReviewService`: create reviews and derive review summaries.
- `MethodologyService`: evaluate which planning methods may help.
- `AdvisorService`: orchestrate AI suggestions and validate proposed actions.

Do not let UI components calculate authoritative progress or scheduling results.

## 11. Security and privacy

- Authenticate all private operations.
- Authorize access at the record/service level, not only by hiding UI.
- Validate and normalize all input on the server.
- Keep secrets and AI provider keys on the server.
- Apply request limits to expensive AI operations.
- Prevent one user from accessing another user's goals, tasks, or time logs.
- Minimize personal data sent to AI providers.
- Provide a way to edit or delete user data according to the product's data policy.
- Log operational errors without unnecessarily recording private user content.

## 12. Frontend behavior and design preservation

The current design is the source of truth for visual styling.

1. Inspect existing components and page layouts before adding new ones.
2. Reuse existing typography, colors, spacing, icons, breakpoints, and interaction patterns.
3. Preserve responsive behavior.
4. Adapt existing pages and components rather than replacing them.
5. Do not add decorative imagery or visual complexity unless the design calls for it.
6. Keep forms focused and ask only for information needed at that step.
7. Provide clear empty, loading, success, and error states.
8. Ensure calendar and planning views remain usable on smaller screens.

## 13. Testing strategy

### Domain/unit tests
- Goal and milestone validation.
- Period boundary calculations.
- Date and time-zone handling.
- Task prioritization.
- Capacity and schedule allocation.
- Effective-time ratio calculations.
- Recurrence behavior.
- Plan revision rules.

### Integration tests
- User ownership and authorization.
- Goal-to-plan creation.
- Task completion and time logging.
- Weekly review and plan adjustment.
- AI suggestion validation and approval flow.

### UI tests
- Goal onboarding.
- Editing and approving a plan.
- Capturing and prioritizing a task.
- Logging time.
- Completing a weekly review.
- Responsive behavior of existing designs.

## 14. Incremental implementation order

1. **Repository audit:** understand the existing design, routes, components, dependencies, and persistence.
2. **Domain foundation:** goals, milestones, tasks, planning periods, and validation.
3. **Local planning loop:** create big goals, break them into monthly or weekly milestones, and add dated actions; keep the complete flow usable without an account.
4. **Account sync:** merge local plans on sign-in, then sync changes across devices while retaining a local offline copy.
5. **Calendar execution:** show goal dates and dated actions in month/day views; let people add or complete actions from a date page.
6. **Execution:** task inbox, prioritization, time blocks, and completion.
7. **Measurement:** manual time logs and basic summaries.
8. **Review:** weekly/monthly review and controlled plan adjustment.
9. **Methodology guidance:** introduce the ten concepts in relevant workflows.
10. **Advisor and integrations:** add AI-supported recommendations, opt-in reminders, calendar sync, and export after deterministic planning works.

Deliver each phase as a usable vertical slice. Do not implement all modules as disconnected placeholder screens.

## 15. Decisions to confirm from the repository

Before coding, establish:

- Current Next.js version and App Router structure.
- Existing authentication approach.
- Existing database and ORM/ODM.
- Existing component library and styling conventions.
- Current calendar or date libraries, if any.
- Whether an API layer already exists.
- Which parts of the completed design are already implemented.
- Current test and deployment setup.

Record actual decisions in the project's decision log rather than assuming this proposal has already been implemented.
