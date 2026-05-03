import { STORAGE_KEY } from "./plannerConstants";

export async function loadPlanner() {
  try {
    const response = await fetch("/api/planner");
    if (!response.ok) throw new Error(`Load failed: ${response.status}`);
    return await response.json();
  } catch {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  }
}

export async function savePlanner(planner) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(planner));

  const response = await fetch("/api/planner", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(planner)
  });

  if (!response.ok) {
    throw new Error(`Save failed: ${response.status}`);
  }
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function cleanGoals(goals) {
  if (!Array.isArray(goals)) return [];
  return goals
    .filter(goal => goal && hasText(goal.text))
    .map(goal => ({ text: goal.text.trim(), done: !!goal.done }));
}

function cleanTodos(todos) {
  if (!Array.isArray(todos)) return [];
  return todos
    .filter(todo => todo && hasText(todo.text))
    .map(todo => ({
      text: todo.text.trim(),
      category: hasText(todo.category) ? todo.category.trim() : "todo",
      done: !!todo.done
    }));
}

function cleanDays(days) {
  if (!days || typeof days !== "object") return {};
  return Object.entries(days).reduce((cleaned, [dayNumber, day]) => {
    const todos = cleanTodos(day?.todos);
    if (!todos.length) return cleaned;
    cleaned[dayNumber] = {
      todos,
      notes: hasText(day.notes) ? day.notes.trim() : "",
      hoursWorked: hasText(day.hoursWorked) ? day.hoursWorked.trim() : ""
    };
    if (hasText(day.title)) cleaned[dayNumber].title = day.title.trim();
    if (hasText(day.focus)) cleaned[dayNumber].focus = day.focus.trim();
    return cleaned;
  }, {});
}

function cleanPlannerForExport(planner) {
  if (!planner || typeof planner !== "object") return {};
  return Object.entries(planner).reduce((cleaned, [year, yearData]) => {
    if (!yearData || typeof yearData !== "object") return cleaned;
    const months = Object.entries(yearData.months || {}).reduce((cleanedMonths, [monthKey, month]) => {
      const goals = cleanGoals(month?.goals);
      const notes = hasText(month?.notes) ? month.notes.trim() : "";
      const days = cleanDays(month?.days);
      if (!goals.length && !hasText(notes) && !Object.keys(days).length) return cleanedMonths;
      cleanedMonths[monthKey] = { goals, notes, days };
      if (hasText(month.title)) cleanedMonths[monthKey].title = month.title.trim();
      if (hasText(month.focus)) cleanedMonths[monthKey].focus = month.focus.trim();
      return cleanedMonths;
    }, {});

    cleaned[year] = {
      yearlyGoals: cleanGoals(yearData.yearlyGoals),
      quarters: Array.isArray(yearData.quarters) ? yearData.quarters.map(quarter => ({
        objective: hasText(quarter?.objective) ? quarter.objective.trim() : "",
        keyResults: cleanGoals(quarter?.keyResults),
        notes: hasText(quarter?.notes) ? quarter.notes.trim() : ""
      })) : [],
      importantDates: hasText(yearData.importantDates) ? yearData.importantDates.trim() : "",
      months
    };
    return cleaned;
  }, {});
}

export function downloadPlannerJson(planner) {
  const blob = new Blob([JSON.stringify(cleanPlannerForExport(planner), null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "planner-data.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
