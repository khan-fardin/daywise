export type Milestone = {
  id: string;
  title: string;
  targetDate: string;
};

export type Goal = {
  id: string;
  title: string;
  targetDate: string;
  weeklyHours: number;
  milestones: Milestone[];
};

export type WeeklyTask = {
  id: string;
  title: string;
  goalId: string;
  milestoneId: string;
  estimatedHours: number;
  plannedDate: string;
  completed: boolean;
};

export type WeeklyPlan = {
  weekStart: string;
  tasks: WeeklyTask[];
};

export const LOCAL_PLAN_SCHEMA_VERSION = 2 as const;
export type LocalPlanPeriod = "month" | "week";
export type LocalPlanAction = { id: string; title: string; done: boolean; targetDate?: string; updatedAt?: string };
export type LocalPlanMilestone = {
  id: string;
  title: string;
  period: LocalPlanPeriod;
  periodValue: string;
  actions: LocalPlanAction[];
};
export type LocalPlanGoal = {
  id: string;
  title: string;
  outcome: string;
  horizon: string;
  targetDate: string;
  actions: LocalPlanAction[];
  milestones?: LocalPlanMilestone[];
};
export type LocalPlanDocument = {
  schemaVersion: typeof LOCAL_PLAN_SCHEMA_VERSION;
  goals: LocalPlanGoal[];
};

export const DEFAULT_WEEKLY_CAPACITY = 8;
export const MAX_WEEKLY_CAPACITY = 60;
export const MAX_GOAL_HOURS = 40;
export const MAX_TASK_HOURS = 20;

function isDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && formatDateOnly(date) === value;
}

export function formatDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getWeekStartDate(date = new Date()): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return formatDateOnly(monday);
}

export function normalizeWeekStartDate(value: string): string {
  if (!isDateOnly(value)) return getWeekStartDate();
  return getWeekStartDate(new Date(`${value}T12:00:00`));
}

export function shiftWeek(value: string, amount: number): string {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + amount * 7);
  return formatDateOnly(date);
}

export function getWeekEndDate(value: string): string {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + 6);
  return formatDateOnly(date);
}

export function dateIsInWeek(value: string, weekStart: string): boolean {
  if (!isDateOnly(value) || !isDateOnly(weekStart)) return false;
  const end = shiftWeek(weekStart, 1);
  return value >= weekStart && value < end;
}

export function normalizeWeeklyPlans(value: unknown): WeeklyPlan[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((candidate): WeeklyPlan[] => {
    if (!candidate || typeof candidate !== "object") return [];
    const plan = candidate as Partial<WeeklyPlan>;
    if (typeof plan.weekStart !== "string" || !isDateOnly(plan.weekStart) || !Array.isArray(plan.tasks)) return [];
    const weekStart = normalizeWeekStartDate(plan.weekStart);
    const tasks = plan.tasks.flatMap((candidateTask): WeeklyTask[] => {
      if (!candidateTask || typeof candidateTask !== "object") return [];
      const task = candidateTask as Partial<WeeklyTask>;
      if (
        typeof task.id !== "string" || typeof task.title !== "string" ||
        typeof task.goalId !== "string" || typeof task.milestoneId !== "string" ||
        typeof task.estimatedHours !== "number" || task.estimatedHours < 0.25 ||
        task.estimatedHours > MAX_TASK_HOURS || typeof task.plannedDate !== "string" ||
        typeof task.completed !== "boolean"
      ) return [];
      if (task.plannedDate && !dateIsInWeek(task.plannedDate, weekStart)) return [];
      return [{
        id: task.id,
        title: task.title,
        goalId: task.goalId,
        milestoneId: task.milestoneId,
        estimatedHours: task.estimatedHours,
        plannedDate: task.plannedDate,
        completed: task.completed,
      }];
    });
    return [{ weekStart, tasks }];
  });
}

export function totalTaskHours(tasks: WeeklyTask[]): number {
  return tasks.reduce((total, task) => total + task.estimatedHours, 0);
}

export function normalizeGoals(value: unknown): Goal[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((candidate): Goal[] => {
    if (!candidate || typeof candidate !== "object") return [];
    const goal = candidate as Partial<Goal>;
    if (
      typeof goal.id !== "string" || typeof goal.title !== "string" ||
      typeof goal.targetDate !== "string" || typeof goal.weeklyHours !== "number" ||
      (goal.targetDate !== "" && !isDateOnly(goal.targetDate)) ||
      goal.weeklyHours < 1 || goal.weeklyHours > MAX_GOAL_HOURS
    ) return [];

    const milestones = Array.isArray(goal.milestones)
      ? goal.milestones.flatMap((candidateMilestone): Milestone[] => {
        if (!candidateMilestone || typeof candidateMilestone !== "object") return [];
        const milestone = candidateMilestone as Partial<Milestone>;
        if (
          typeof milestone.id !== "string" || typeof milestone.title !== "string" ||
          typeof milestone.targetDate !== "string" ||
          (milestone.targetDate !== "" && !isDateOnly(milestone.targetDate))
        ) return [];
        return [{ id: milestone.id, title: milestone.title, targetDate: milestone.targetDate }];
      })
      : [];

    return [{
      id: goal.id,
      title: goal.title,
      targetDate: goal.targetDate,
      weeklyHours: goal.weeklyHours,
      milestones,
    }];
  });
}

export function totalPlannedHours(goals: Goal[]): number {
  return goals.reduce((total, goal) => total + goal.weeklyHours, 0);
}

export function getMilestoneDateIssue(
  milestones: Milestone[],
  goalTargetDate: string,
): "after_goal" | "out_of_order" | null {
  let previousDate = "";
  for (const milestone of milestones) {
    if (!milestone.targetDate) continue;
    if (goalTargetDate && milestone.targetDate > goalTargetDate) return "after_goal";
    if (previousDate && milestone.targetDate < previousDate) return "out_of_order";
    previousDate = milestone.targetDate;
  }
  return null;
}
