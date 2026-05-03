import {
  MONTH_GOAL_TEMPLATES,
  MONTHS,
  QUARTER_TEMPLATES,
  QUARTERS,
  YEAR_GOAL_TEMPLATES
} from "./plannerConstants";

export function monthId(year, monthIndex) {
  return `${year}-${String(Number(monthIndex) + 1).padStart(2, "0")}`;
}

export function createGoal(text) {
  return { text, done: false };
}

export function createQuarter(index) {
  const template = QUARTER_TEMPLATES[index] || QUARTER_TEMPLATES[0];
  return {
    objective: template.objective,
    keyResults: template.keyResults.map(createGoal),
    notes: ""
  };
}

export function createMonth(year, monthIndex) {
  return {
    goals: MONTH_GOAL_TEMPLATES.map(createGoal),
    notes: "",
    days: {},
    focus: `${MONTHS[monthIndex]} planning and execution.`,
    title: `${MONTHS[monthIndex]} ${year}`
  };
}

export function createYear() {
  return {
    yearlyGoals: YEAR_GOAL_TEMPLATES.map(createGoal),
    quarters: QUARTERS.map((_, index) => createQuarter(index)),
    months: {},
    importantDates: ""
  };
}

function normalizeGoals(goals, templates = []) {
  if (!Array.isArray(goals)) return templates.map(createGoal);
  return goals.map(goal => {
    if (typeof goal === "string") return { text: goal, done: false };
    return { text: goal?.text || "", done: !!goal?.done };
  });
}

function normalizeQuarters(quarters) {
  const source = Array.isArray(quarters) ? quarters : [];
  return QUARTERS.map((_, index) => {
    const current = source[index] || createQuarter(index);
    const template = QUARTER_TEMPLATES[index];
    return {
      objective: current.objective || template.objective,
      keyResults: normalizeGoals(current.keyResults, template.keyResults),
      notes: current.notes || ""
    };
  });
}

export function ensureYearData(planner, year) {
  const next = { ...(planner || {}) };
  const yearKey = String(year);
  const yearData = next[yearKey] && typeof next[yearKey] === "object"
    ? { ...next[yearKey] }
    : createYear();

  yearData.yearlyGoals = normalizeGoals(yearData.yearlyGoals, YEAR_GOAL_TEMPLATES);
  yearData.quarters = normalizeQuarters(yearData.quarters);
  yearData.months = yearData.months && typeof yearData.months === "object" ? { ...yearData.months } : {};
  yearData.importantDates = yearData.importantDates || "";

  MONTHS.forEach((_, monthIndex) => {
    const id = monthId(year, monthIndex);
    const current = yearData.months[id] && typeof yearData.months[id] === "object"
      ? { ...yearData.months[id] }
      : createMonth(year, monthIndex);

    current.goals = normalizeGoals(current.goals, MONTH_GOAL_TEMPLATES);
    current.notes = current.notes || "";
    current.days = current.days && typeof current.days === "object" ? { ...current.days } : {};
    current.focus = current.focus || `${MONTHS[monthIndex]} planning and execution.`;
    current.title = current.title || `${MONTHS[monthIndex]} ${year}`;
    yearData.months[id] = current;
  });

  next[yearKey] = yearData;
  return next;
}

export function ensureDayData(planner, year, monthIndex, dayNumber) {
  const next = ensureYearData(planner, year);
  const month = next[String(year)].months[monthId(year, monthIndex)];
  const dayKey = String(dayNumber);
  const current = month.days[dayKey] && typeof month.days[dayKey] === "object"
    ? { ...month.days[dayKey] }
    : { todos: [], notes: "", hoursWorked: "" };

  current.todos = Array.isArray(current.todos)
    ? current.todos.map(todo => {
        if (typeof todo === "string") return { text: todo, category: "todo", done: false };
        return {
          text: todo?.text || "",
          category: todo?.category || "todo",
          done: !!todo?.done
        };
      })
    : [];
  current.notes = current.notes || "";
  current.hoursWorked = current.hoursWorked ?? "";
  month.days[dayKey] = current;
  return next;
}

export function getStatsForYear(yearData) {
  const yearlyGoalsDone = yearData.yearlyGoals.filter(goal => goal.done).length;
  const totalKeyResults = yearData.quarters.reduce((sum, quarter) => sum + quarter.keyResults.length, 0);
  const doneKeyResults = yearData.quarters.reduce(
    (sum, quarter) => sum + quarter.keyResults.filter(result => result.done).length,
    0
  );
  const months = Object.values(yearData.months || {});
  const activeMonths = months.filter(month =>
    month.notes ||
    month.goals.some(goal => goal.done) ||
    Object.values(month.days || {}).some(day => Array.isArray(day.todos) && day.todos.length)
  ).length;
  const todoCount = months.reduce(
    (sum, month) => sum + Object.values(month.days || {}).reduce(
      (daySum, day) => daySum + (Array.isArray(day.todos) ? day.todos.length : 0),
      0
    ),
    0
  );

  return { yearlyGoalsDone, doneKeyResults, totalKeyResults, activeMonths, todoCount };
}

export function getStatsForMonth(month) {
  const days = Object.values(month.days || {});
  const todoTotal = days.reduce((sum, day) => sum + (Array.isArray(day.todos) ? day.todos.length : 0), 0);
  const todoDone = days.reduce(
    (sum, day) => sum + (Array.isArray(day.todos) ? day.todos.filter(todo => todo.done).length : 0),
    0
  );
  return {
    goalDone: month.goals.filter(goal => goal.done).length,
    todoTotal,
    todoDone,
    activeDays: days.filter(day => day.notes || (Array.isArray(day.todos) && day.todos.length)).length
  };
}

export function getStatsForDay(day) {
  const total = Array.isArray(day.todos) ? day.todos.length : 0;
  const done = Array.isArray(day.todos) ? day.todos.filter(todo => todo.done).length : 0;
  return {
    total,
    done,
    open: total - done,
    percent: total ? Math.round((done / total) * 100) : 0
  };
}
