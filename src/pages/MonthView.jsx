import { Link, useParams } from "react-router-dom";
import ExportJsonButton from "../components/ExportJsonButton";
import GoalList from "../components/GoalList";
import Header from "../components/Header";
import StatGrid from "../components/StatGrid";
import { MONTHS, WEEKDAYS } from "../data/plannerConstants";
import { createGoal, ensureYearData, getStatsForMonth, monthId } from "../data/plannerShape";
import { usePlanner } from "../state/PlannerContext";

export default function MonthView() {
  const params = useParams();
  const selectedYear = Number(params.year || new Date().getFullYear());
  const selectedMonthIndex = Number(params.month || new Date().getMonth());
  const { planner, status, updatePlanner } = usePlanner();
  const readyPlanner = ensureYearData(planner, selectedYear);
  const yearData = readyPlanner[String(selectedYear)];
  const month = yearData.months[monthId(selectedYear, selectedMonthIndex)];
  const stats = getStatsForMonth(month);

  const prevYear = selectedMonthIndex === 0 ? selectedYear - 1 : selectedYear;
  const prevMonth = selectedMonthIndex === 0 ? 11 : selectedMonthIndex - 1;
  const nextYear = selectedMonthIndex === 11 ? selectedYear + 1 : selectedYear;
  const nextMonth = selectedMonthIndex === 11 ? 0 : selectedMonthIndex + 1;

  function updateMonth(mutator) {
    updatePlanner(current => {
      const next = ensureYearData(current, selectedYear);
      const target = next[String(selectedYear)].months[monthId(selectedYear, selectedMonthIndex)];
      mutator(target);
      return { ...next };
    });
  }

  if (status === "loading") return <p className="shell">Loading planner...</p>;

  return (
    <>
      <Header
        title={`${MONTHS[selectedMonthIndex]} ${selectedYear}`}
        subtitle={`Calendar view for ${MONTHS[selectedMonthIndex]} with monthly goals and day links.`}
        year={selectedYear}
      />
      <main>
        <aside className="card">
          <h2>Month goals</h2>
          <StatGrid stats={[
            { value: `${stats.goalDone}/${month.goals.length}`, label: "monthly goals done" },
            { value: stats.todoTotal, label: "todos tracked" },
            { value: stats.todoDone, label: "todos done" },
            { value: stats.activeDays, label: "active days" }
          ]} />
          <GoalList
            goals={month.goals}
            label="Monthly goal"
            onToggle={(index, done) => updateMonth(data => { data.goals[index].done = done; })}
            onTextChange={(index, text) => updateMonth(data => { data.goals[index].text = text; })}
            onRemove={index => updateMonth(data => { data.goals.splice(index, 1); })}
            onAdd={text => updateMonth(data => { data.goals.push(createGoal(text)); })}
          />
          <h3 style={{ marginTop: 18 }}>Month notes</h3>
          <textarea
            value={month.notes}
            placeholder="What needs attention this month? What are the key dates?"
            onChange={event => updateMonth(data => { data.notes = event.target.value; })}
          />
          <div className="button-row">
            <ExportJsonButton />
            <Link className="link-btn secondary" to={`/year/${selectedYear}`}>Back to year</Link>
          </div>
        </aside>

        <section className="stack">
          <section className="card">
            <div className="calendar-header">
              <div>
                <h2>{month.title}</h2>
                <p className="small">{month.focus}</p>
              </div>
              <div className="button-row" style={{ marginTop: 0 }}>
                <Link className="link-btn secondary" to={`/month/${prevYear}/${prevMonth}`}>Previous</Link>
                <Link className="link-btn secondary" to={`/month/${nextYear}/${nextMonth}`}>Next</Link>
              </div>
            </div>
            <CalendarGrid
              year={selectedYear}
              monthIndex={selectedMonthIndex}
              days={month.days || {}}
            />
          </section>
        </section>
      </main>
    </>
  );
}

function CalendarGrid({ year, monthIndex, days }) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = Array.from({ length: 42 }, (_, index) => index - firstDay + 1);

  return (
    <div className="calendar-wrap">
      <div className="calendar-grid">
        {WEEKDAYS.map(day => <div className="weekday" key={day}>{day}</div>)}
        {cells.map((dayNumber, index) => {
          if (dayNumber < 1 || dayNumber > daysInMonth) {
            return <div className="day-cell empty" key={`empty-${index}`} />;
          }

          const dayData = days[String(dayNumber)] || { todos: [], notes: "" };
          const todos = Array.isArray(dayData.todos) ? dayData.todos : [];
          const todoDone = todos.filter(todo => todo.done).length;
          const todoTotal = todos.length;

          return (
            <Link className="day-cell" to={`/day/${year}/${monthIndex}/${dayNumber}`} key={dayNumber}>
              <div className="day-number">{dayNumber}</div>
              {dayData.notes ? <div className="day-dot" /> : null}
              <div className="day-note-preview">
                {todoTotal ? `${todoDone}/${todoTotal} todos` : (dayData.notes || "Add a note or todo")}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
