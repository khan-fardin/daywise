# Time Management Advisor - Daywise


A science-informed personal planning platform that helps people understand how they use their time, define meaningful goals, turn those goals into realistic plans, and adapt those plans through regular reflection.

The product is no longer an ecommerce calendar store. The calendar-inspired design remains the visual foundation, but the core product is now a digital time-management advisor.

## Product principles

- **Preserve the existing design.** The current UI is complete and is the foundation for implementation. Do not redesign, replace, or substantially restructure it unless explicitly requested.
- **Plan from long-term to short-term.** Connect life goals and annual direction to monthly milestones, weekly objectives, and daily actions.
- **Measure before optimizing.** Help users understand their actual time use before prescribing changes.
- **Adapt rather than punish.** Missed tasks are information for review, not evidence of personal failure.
- **Use methods appropriately.** Recommend techniques based on the user's needs; do not force every method on every user.
- **Be transparent about evidence.** Distinguish established research findings from popular productivity heuristics and product-specific recommendations.
- **Keep the user in control.** AI may assist with interpretation and suggestions, but users approve meaningful changes to their plans.

## Core experience

1. Assess goals, responsibilities, constraints, available time, and current planning challenges.
2. Measure time use to establish a realistic baseline.
3. Capture and prioritize tasks.
4. Generate an editable plan at the appropriate time horizons.
5. Support execution through a calendar, time blocks, routines, and focus sessions.
6. Review actual progress and identify obstacles.
7. Recommend adjustments and update future plans with user approval.

## Ten planning concepts

1. Measure Your Time
2. Eisenhower Matrix
3. Time Blocking and optional Pomodoro sessions
4. Two-Minute Rule
5. Personalized Morning Routine
6. Single Source of Action — Do, Defer, Delegate, or Delete
7. Repeatable Processes
8. Win the Week, Not the Day
9. Scheduled Distraction Time
10. Trident-style long-range planning using a year-at-a-glance / 52-week view

These are flexible tools, not mandatory steps or universal rules.

## Documentation

- [`project-context.md`](./project-context.md) — vision, audience, scope, principles, and product behavior.
- [`architecture.md`](./architecture.md) — proposed application architecture, boundaries, and data flow.
- [`decision-log.md`](./decision-log.md) — repository findings and implementation decisions verified so far.

## Before implementation

1. Inspect the existing repository, framework version, dependencies, routes, components, styling system, and current design.
2. Map the existing implementation to the product described in these documents.
3. Preserve existing visual design and working behavior.
4. Identify gaps and propose the smallest useful implementation step.
5. Do not assume a feature, integration, database, or AI capability exists unless verified in the repository.

Build incrementally. Prefer complete, testable user journeys over disconnected placeholder screens.
