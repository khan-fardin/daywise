# Project Context — A Big Calendar

## 1. Product summary

The project is a personal time-management advisor. It helps users understand their current use of time, define goals, create realistic plans from annual to daily horizons, execute those plans, and learn from their progress.

The initial concept was an ecommerce website for calendars. That direction has changed: the product is now a digital planning and advisory platform. The existing website design has already been completed and should remain the visual foundation. The task is to evolve the product's purpose and functionality around that design, not to start a new visual redesign.

## 2. Problem

People often have ambitions but struggle to translate them into consistent action. Common problems include:

- Not knowing where their time actually goes.
- Confusing urgent activity with important progress.
- Setting goals without breaking them into manageable milestones.
- Overloading daily schedules.
- Switching between scattered task lists and calendars.
- Finding it difficult to maintain routines.
- Losing perspective after an unproductive day.
- Failing to review plans and adjust when circumstances change.

The product should help users move from vague intentions to a realistic, observable, and adaptable planning process.

## 3. Vision

Help people make intentional use of their time and make steady progress toward goals through structured planning, practical behavioral methods, measurement, and personalized guidance.

The platform should behave more like an advisor than a static calendar or task list.

A schedule generator tells a user what to do. An advisor also helps the user understand why a plan is appropriate, checks what happened, identifies friction, and helps improve the next plan.

## 4. Intended audience

The long-term audience is broad:

- Students managing coursework, exams, and skill development.
- Professionals managing career goals and work responsibilities.
- People developing personal projects or learning new skills.
- Individuals building routines and managing everyday responsibilities.
- Anyone who wants to plan across multiple time horizons.

Do not hard-code the product around one occupation or age group. During the MVP, examples can prioritize study, skill development, career growth, and personal projects.

## 5. Core user journey

### Step 1 — Understand the user

Collect only information needed to create a useful plan:

- Goal or goals and desired outcomes.
- Current position, experience, or baseline.
- Target date or preferred planning horizon.
- Fixed commitments and responsibilities.
- Available time and realistic weekly capacity.
- Relevant constraints, preferences, and obstacles.
- Existing routines and planning habits.

Allow users to skip nonessential questions and refine information later.

### Step 2 — Measure current time use

Offer lightweight time logging and activity categorization. The user should be able to record activities manually and, if later implemented, use timers.

Help users identify patterns rather than judging activities as inherently good or bad. Sleep, rest, family responsibilities, and leisure are legitimate parts of life.

### Step 3 — Clarify and prioritize goals

Help users turn broad ambitions into specific outcomes, identify dependencies, and distinguish important goals from immediate demands.

### Step 4 — Create a layered plan

Use the planning horizon appropriate to the goal:

- Long-term direction / annual plan.
- Quarterly or monthly milestones.
- Weekly objectives.
- Daily tasks and time blocks.
- Short focus sessions when useful.

Not every goal needs a full year. Users should be able to choose shorter or longer horizons.

### Step 5 — Execute

Provide one trusted place for tasks and plans, a calendar-oriented view, time blocks, routines, recurring processes, and optional focus sessions.

### Step 6 — Review and adapt

Support daily check-ins and weekly/monthly reviews. Compare planned work with actual progress, understand why differences occurred, and propose realistic changes.

Do not automatically interpret missed tasks as laziness or failure.

### Planning structure and storage modes

The main work surface is a large year calendar. A user can keep several big goals, set a monthly or weekly milestone under each goal, then attach dated actions to those milestones. Dates let the calendar show the same action in the relevant week and day. Not every action needs a time block.

Planning should work without an account and save in the user's browser. After a user signs in, automatically merge the existing local plan with their account plan and sync future edits across devices. Keep the local copy available for offline use. Clearly show whether data is saved locally, syncing, or synced. Keep every account plan private to the authenticated user.

The planning slice includes big goals, monthly or weekly milestones, and dated actions with local-first account sync. Reviews and reminders are later slices.

## 6. Methodology

The product incorporates ten practical time-management concepts:

1. **Measure Your Time:** Establish a baseline by recording how time is spent.
2. **Eisenhower Matrix:** Classify tasks by urgency and importance.
3. **Time Blocking:** Reserve specific periods for tasks; offer Pomodoro as an optional focus pattern.
4. **Two-Minute Rule:** Consider completing a genuinely tiny task immediately when it will not interrupt higher-priority work.
5. **Morning Routine:** Help users create a routine suited to their own schedule, not a universal early-wakeup prescription.
6. **Single Source of Action:** Consolidate task capture and use Do, Defer, Delegate, or Delete to process tasks.
7. **Repeatable Processes:** Turn recurring work into reusable checklists, templates, or routines.
8. **Win the Week, Not the Day:** Evaluate progress over a meaningful period rather than overreacting to one difficult day.
9. **Scheduled Distraction Time:** Let users intentionally allocate time for social media and other leisure activities.
10. **Trident-style long-range planning:** Use a year-at-a-glance or 52-week view to connect near-term action with long-term direction.

These methods should be configurable and recommended according to the user's circumstances. They should not be represented as equally validated scientific interventions. Distinguish research-backed principles, practical heuristics, and product-specific design choices.

## 7. Product principles

### Realism over ideal schedules
Plans must respect available time, fixed commitments, task estimates, breaks, and uncertainty. Avoid filling every free minute.

### Flexibility over rigidity
Users can edit plans. Changes in circumstances should lead to replanning, not guilt.

### Progress over activity
Measure meaningful outcomes and milestones, not just hours spent or tasks checked off.

### Explainability
Explain why a method or adjustment is recommended, including relevant trade-offs and limitations.

### User agency
Users approve significant changes. AI suggestions must not silently overwrite goals, deadlines, or schedules.

### Privacy and data minimization
Time logs, goals, routines, and personal reflections can be sensitive. Collect only what is needed, protect it, and provide clear user controls.

## 8. MVP scope

The first useful version should focus on a complete planning-and-review loop.

### Include

- Account and basic profile, if authentication is part of the existing project.
- Goal creation and editing.
- Goal horizon and milestone management.
- Availability and fixed-commitment setup.
- Task capture and prioritization.
- Annual / monthly / weekly / daily plan views where relevant.
- Basic time logging.
- Time blocks and recurring tasks.
- Weekly review and progress summaries.
- Manual rescheduling and plan adjustment.

### Defer until the core loop works

- Fully autonomous AI scheduling.
- Complex productivity scoring.
- Social feeds, competitions, and public leaderboards.
- Deep third-party calendar integrations.
- Automatic tracking of device/app usage.
- Large libraries of rigid productivity templates.
- Paid subscriptions and ecommerce features.

## 9. Success measures

Evaluate whether the product helps users plan and adapt, not whether it maximizes screen time.

Potential measures:

- Percentage of users who create a goal and a first plan.
- Percentage who complete a first weekly review.
- Weekly active planning users.
- Planned tasks completed, interpreted with context.
- Plans adjusted rather than abandoned.
- User-reported clarity about priorities and time use.
- Retention across multiple weekly review cycles.

Avoid treating a high effective-time ratio as a universal measure of a good life. If shown, it must be user-defined, contextual, and clearly explained.

## 10. Non-goals

- The product is not a medical or mental-health service.
- It does not promise guaranteed achievement or scientifically optimal schedules.
- It does not assume every minute should be productive.
- It is not simply a chatbot that generates generic timetables.
- It is no longer primarily an ecommerce storefront for physical calendars.

## 11. Design constraint

The existing design is complete and should be preserved. Implementation work should:

1. Inspect current pages and components.
2. Reuse existing layouts, typography, colors, spacing, and responsive behavior.
3. Change labels, content, navigation, and interactions only as needed for the new product.
4. Add functionality within the established visual language.
5. Ask before making a substantial redesign or replacing a page.

## 12. Open product decisions

Confirm during implementation rather than making hidden assumptions:

- Whether users can manage multiple goals simultaneously in the MVP.
- Whether time tracking is manual, timer-based, or both.
- Whether AI is included in the first release or introduced after deterministic planning works.
- Whether the initial year view is a 52-week grid, a conventional calendar, or both.
- Which notification channels, if any, are required.
- Whether users can export or print plans.
