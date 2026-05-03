import { Link, useNavigate, useParams } from "react-router-dom";
import ExportJsonButton from "../components/ExportJsonButton";
import GoalList from "../components/GoalList";
import Header from "../components/Header";
import StatGrid from "../components/StatGrid";
import { MONTHS, QUARTERS, QUARTER_TEMPLATES, YEAR_GOAL_TEMPLATES } from "../data/plannerConstants";
import { createGoal, ensureYearData, getStatsForYear, monthId } from "../data/plannerShape";
import { usePlanner } from "../state/PlannerContext";

export default function YearView() {
  const params = useParams();
  const navigate = useNavigate();
  const selectedYear = Number(params.year || new Date().getFullYear());
  const { planner, status, updatePlanner } = usePlanner();
  const readyPlanner = ensureYearData(planner, selectedYear);
  const yearData = readyPlanner[String(selectedYear)];
  const stats = getStatsForYear(yearData);

  function updateYear(mutator) {
    updatePlanner(current => {
      const next = ensureYearData(current, selectedYear);
      mutator(next[String(selectedYear)]);
      return { ...next };
    });
  }

  function resetYear() {
    if (!confirm("Reset all data for this year? This cannot be undone.")) return;
    updatePlanner(current => ({
      ...current,
      [selectedYear]: {
        yearlyGoals: YEAR_GOAL_TEMPLATES.map(createGoal),
        quarters: QUARTERS.map((_, index) => ({
          objective: QUARTER_TEMPLATES[index].objective,
          keyResults: QUARTER_TEMPLATES[index].keyResults.map(createGoal),
          notes: ""
        })),
        months: {},
        importantDates: ""
      }
    }));
  }

  if (status === "loading") return <p className="shell">Loading planner...</p>;

  return (
    <>
      <Header
        title="Annual Planner Studio"
        subtitle="Quarterly OKRs, yearly goals, and a month-by-month roadmap. Click a month to open its calendar."
        year={selectedYear}
      />
      <main>
        <aside className="card">
          <h2>Year overview</h2>
          <label htmlFor="yearInput">
            Active year
            <input
              id="yearInput"
              type="number"
              min="2000"
              max="2100"
              value={selectedYear}
              onChange={event => {
                const nextYear = parseInt(event.target.value, 10);
                if (!Number.isNaN(nextYear)) navigate(`/year/${nextYear}`);
              }}
            />
          </label>
          <StatGrid stats={[
            { value: stats.yearlyGoalsDone, label: "yearly goals done" },
            { value: `${stats.doneKeyResults}/${stats.totalKeyResults}`, label: "key results done" },
            { value: stats.activeMonths, label: "active months" },
            { value: stats.todoCount, label: "day todos tracked" }
          ]} />

          <h3 style={{ marginTop: 18 }}>Yearly goals</h3>
          <GoalList
            goals={yearData.yearlyGoals}
            label="Yearly goal"
            compact
            onToggle={(index, done) => updateYear(data => { data.yearlyGoals[index].done = done; })}
            onTextChange={(index, text) => updateYear(data => { data.yearlyGoals[index].text = text; })}
            onRemove={index => updateYear(data => { data.yearlyGoals.splice(index, 1); })}
            onAdd={text => updateYear(data => { data.yearlyGoals.push(createGoal(text)); })}
          />

          <h3 style={{ marginTop: 18 }}>Important dates</h3>
          <textarea
            value={yearData.importantDates}
            placeholder="Deadlines, birthdays, trips, reviews, appointments, and other date-specific items."
            onChange={event => updateYear(data => { data.importantDates = event.target.value; })}
          />
          <div className="button-row">
            <ExportJsonButton />
            <button id="resetYearBtn" className="danger" type="button" onClick={resetYear}>Reset year</button>
          </div>
        </aside>

        <section className="stack">
          <section className="card">
            <div className="section-head">
              <div>
                <h2>Quarterly OKRs</h2>
                <p className="small">Each quarter gets one objective and three key results.</p>
              </div>
            </div>
            <div className="quarter-grid">
              {yearData.quarters.map((quarter, quarterIndex) => {
                const completed = quarter.keyResults.filter(result => result.done).length;
                return (
                  <div className="quarter-card" key={QUARTERS[quarterIndex]}>
                    <strong>{QUARTERS[quarterIndex]}</strong>
                    <span>{completed}/{quarter.keyResults.length} key results complete</span>
                    <label>
                      Objective
                      <textarea
                        value={quarter.objective}
                        style={{ minHeight: 72 }}
                        onChange={event => updateYear(data => { data.quarters[quarterIndex].objective = event.target.value; })}
                      />
                    </label>
                    <div className="task-list">
                      {quarter.keyResults.map((result, resultIndex) => (
                        <div className={`task${result.done ? " done" : ""}`} key={`${quarterIndex}-${resultIndex}`}>
                          <input
                            type="checkbox"
                            checked={result.done}
                            onChange={event => updateYear(data => {
                              data.quarters[quarterIndex].keyResults[resultIndex].done = event.target.checked;
                            })}
                          />
                          <div className="task-body">
                            <label>Key result {resultIndex + 1}</label>
                            <div className="task-controls">
                              <input
                                type="text"
                                value={result.text}
                                onChange={event => updateYear(data => {
                                  data.quarters[quarterIndex].keyResults[resultIndex].text = event.target.value;
                                })}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <label>
                      Quarter notes
                      <textarea
                        value={quarter.notes || ""}
                        style={{ minHeight: 72 }}
                        onChange={event => updateYear(data => { data.quarters[quarterIndex].notes = event.target.value; })}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="section-head">
              <div>
                <h2>Year at a glance</h2>
                <p className="small">Click a month to open its calendar view.</p>
              </div>
              <div className="section-actions">
                <button className="secondary" type="button" onClick={() => window.print()}>Print</button>
              </div>
            </div>
            <div className="year-grid">
              {MONTHS.map((name, monthIndex) => {
                const month = yearData.months[monthId(selectedYear, monthIndex)];
                const todoTotal = Object.values(month.days || {}).reduce(
                  (sum, day) => sum + (Array.isArray(day.todos) ? day.todos.length : 0),
                  0
                );
                const todoDone = Object.values(month.days || {}).reduce(
                  (sum, day) => sum + (Array.isArray(day.todos) ? day.todos.filter(todo => todo.done).length : 0),
                  0
                );
                const percent = todoTotal ? Math.round((todoDone / todoTotal) * 100) : 0;
                const goalDone = month.goals.filter(goal => goal.done).length;

                return (
                  <Link className="month-card" to={`/month/${selectedYear}/${monthIndex}`} key={name}>
                    <strong>{name}</strong>
                    <span>{goalDone}/{month.goals.length} monthly goals, {todoDone}/{todoTotal} day todos</span>
                    <div className="mini-bar"><div style={{ width: `${percent}%` }} /></div>
                  </Link>
                );
              })}
            </div>
          </section>
        </section>
      </main>
    </>
  );
}
