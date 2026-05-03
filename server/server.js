import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const DATA_FILE = path.join(__dirname, "planner-data.json");
const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json({ limit: "2mb" }));

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function cleanGoals(goals) {
  if (!Array.isArray(goals)) return [];
  return goals
    .filter(goal => goal && hasText(goal.text))
    .map(goal => ({
      text: goal.text.trim(),
      done: !!goal.done
    }));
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

function cleanMonths(months) {
  if (!months || typeof months !== "object") return {};

  return Object.entries(months).reduce((cleaned, [monthId, month]) => {
    const goals = cleanGoals(month?.goals);
    const notes = hasText(month?.notes) ? month.notes.trim() : "";
    const days = cleanDays(month?.days);

    if (!goals.length && !hasText(notes) && !Object.keys(days).length) {
      return cleaned;
    }

    cleaned[monthId] = { goals, notes, days };
    if (hasText(month.title)) cleaned[monthId].title = month.title.trim();
    if (hasText(month.focus)) cleaned[monthId].focus = month.focus.trim();

    return cleaned;
  }, {});
}

function cleanQuarters(quarters) {
  if (!Array.isArray(quarters)) return [];
  return quarters.map(quarter => ({
    objective: hasText(quarter?.objective) ? quarter.objective.trim() : "",
    keyResults: cleanGoals(quarter?.keyResults),
    notes: hasText(quarter?.notes) ? quarter.notes.trim() : ""
  }));
}

function cleanPlanner(planner) {
  if (!planner || typeof planner !== "object") return {};

  return Object.entries(planner).reduce((cleaned, [year, yearData]) => {
    if (!yearData || typeof yearData !== "object") return cleaned;

    const yearlyGoals = cleanGoals(yearData.yearlyGoals);
    const quarters = cleanQuarters(yearData.quarters);
    const months = cleanMonths(yearData.months);
    const importantDates = hasText(yearData.importantDates) ? yearData.importantDates.trim() : "";

    if (!yearlyGoals.length && !quarters.length && !Object.keys(months).length && !hasText(importantDates)) {
      return cleaned;
    }

    cleaned[year] = {
      yearlyGoals,
      quarters,
      importantDates,
      months
    };

    return cleaned;
  }, {});
}

async function readPlannerFile() {
  try {
    const text = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(text || "{}");
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

async function writePlannerFile(planner) {
  const cleanedPlanner = cleanPlanner(planner);
  await fs.writeFile(DATA_FILE, `${JSON.stringify(cleanedPlanner, null, 2)}\n`, "utf8");
  return cleanedPlanner;
}

app.get("/api/planner", async (req, res, next) => {
  try {
    res.json(await readPlannerFile());
  } catch (error) {
    next(error);
  }
});

app.put("/api/planner", async (req, res, next) => {
  try {
    const savedPlanner = await writePlannerFile(req.body);
    res.json({ ok: true, planner: savedPlanner });
  } catch (error) {
    next(error);
  }
});

app.use(express.static(DIST_DIR));

app.get("*", async (req, res, next) => {
  try {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Planner server error" });
});

app.listen(PORT, () => {
  console.log(`Planner API running at http://localhost:${PORT}`);
});
