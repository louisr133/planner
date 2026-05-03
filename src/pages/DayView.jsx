import { Link, useParams } from "react-router-dom";
import ExportJsonButton from "../components/ExportJsonButton";
import Header from "../components/Header";
import StatGrid from "../components/StatGrid";
import TodoList from "../components/TodoList";
import { MONTHS, SCHEDULE_BLOCKS } from "../data/plannerConstants";
import { ensureDayData, getStatsForDay, monthId } from "../data/plannerShape";
import { usePlanner } from "../state/PlannerContext";

export default function DayView() {
  const params = useParams();
  const selectedYear = Number(params.year || new Date().getFullYear());
  const selectedMonthIndex = Number(params.month || new Date().getMonth());
  const selectedDay = Number(params.day || new Date().getDate());
  const { planner, status, updatePlanner } = usePlanner();
  const readyPlanner = ensureDayData(planner, selectedYear, selectedMonthIndex, selectedDay);
  const month = readyPlanner[String(selectedYear)].months[monthId(selectedYear, selectedMonthIndex)];
  const day = month.days[String(selectedDay)];
  const stats = getStatsForDay(day);
  const hoursValue = parseFloat(day.hoursWorked || 0);

  function updateDay(mutator) {
    updatePlanner(current => {
      const next = ensureDayData(current, selectedYear, selectedMonthIndex, selectedDay);
      const target = next[String(selectedYear)].months[monthId(selectedYear, selectedMonthIndex)].days[String(selectedDay)];
      mutator(target);
      return { ...next };
    });
  }

  if (status === "loading") return <p className="shell">Loading planner...</p>;

  return (
    <>
      <Header
        title={`${MONTHS[selectedMonthIndex]} ${selectedDay}, ${selectedYear}`}
        subtitle="Daily todo list for the selected day."
        year={selectedYear}
      />
      <main>
        <aside className="card">
          <h2>Day summary</h2>
          <StatGrid stats={[
            { value: stats.done, label: "todos done" },
            { value: stats.total, label: "todos total" },
            { value: stats.open, label: "todos open" },
            { value: day.notes ? 1 : 0, label: "note present" }
          ]} />
          <div className="progress-panel">
            <div className="progress-head">
              <h3>Progress tracker</h3>
              <span className="small">{stats.percent}% complete</span>
            </div>
            <div className="progress-bar" aria-label="daily progress">
              <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
            </div>
          </div>
          <StatGrid
            single
            stats={[
              {
                value: Number.isNaN(hoursValue) ? "0" : hoursValue.toFixed(hoursValue % 1 === 0 ? 0 : 2),
                label: "hours worked"
              }
            ]}
          />
          <label htmlFor="hoursWorkedInput">
            Hours worked
            <input
              id="hoursWorkedInput"
              type="number"
              min="0"
              step="0.25"
              placeholder="Example: 3.5"
              value={day.hoursWorked || ""}
              onChange={event => updateDay(data => { data.hoursWorked = event.target.value; })}
            />
          </label>
          <h3 style={{ marginTop: 18 }}>Day note</h3>
          <textarea
            value={day.notes || ""}
            placeholder="Write a note or reminder for this day."
            onChange={event => updateDay(data => { data.notes = event.target.value; })}
          />
          <div className="button-row">
            <ExportJsonButton />
            <Link className="link-btn secondary" to={`/month/${selectedYear}/${selectedMonthIndex}`}>Back to month</Link>
            <Link className="link-btn secondary" to={`/year/${selectedYear}`}>Back to year</Link>
          </div>
        </aside>

        <section className="stack">
          <section className="card">
            <h2>{day.title || `${MONTHS[selectedMonthIndex]} ${selectedDay}, ${selectedYear}`}</h2>
            <p className="small">{day.focus || month.focus}</p>
            <TodoList
              todos={day.todos}
              onToggle={(index, done) => updateDay(data => { data.todos[index].done = done; })}
              onTextChange={(index, text) => updateDay(data => { data.todos[index].text = text; })}
              onCategoryChange={(index, category) => updateDay(data => { data.todos[index].category = category; })}
              onRemove={index => updateDay(data => { data.todos.splice(index, 1); })}
              onAdd={text => updateDay(data => { data.todos.push({ text, category: "todo", done: false }); })}
            />
            <div className="day-plan">
              <h3>Suggested time blocks</h3>
              <div>
                {SCHEDULE_BLOCKS.map(([time, task]) => (
                  <div className="schedule-item" key={time}>
                    <strong>{time}</strong>
                    <span>{task}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </section>
      </main>
    </>
  );
}
