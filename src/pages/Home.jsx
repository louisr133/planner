import { Link, useLocation } from "react-router-dom";
import ExportJsonButton from "../components/ExportJsonButton";

export default function Home() {
  const today = new Date();
  const location = useLocation();
  const requestedYear = parseInt(new URLSearchParams(location.search).get("year") || "", 10);
  const year = Number.isNaN(requestedYear) ? today.getFullYear() : requestedYear;
  const month = today.getMonth();
  const day = today.getDate();

  return (
    <div className="shell">
      <section className="hero">
        <div className="hero-meta">
          <span className="pill">Annual planner</span>
          <span className="pill">{year}</span>
        </div>
        <h1>Plan the year, then zoom into each month and day.</h1>
        <p>
          Use one clean workspace for yearly goals, quarterly OKRs, monthly calendars, and daily todos.
          Everything saves through the local planner API when the Node server is running.
        </p>
        <div className="actions">
          <Link className="button" to={`/year/${year}`}>Open year</Link>
          <Link className="button secondary" to={`/month/${year}/${month}`}>Open month</Link>
          <Link className="button secondary" to={`/day/${year}/${month}/${day}`}>Open day</Link>
          <ExportJsonButton />
        </div>
      </section>

      <section className="content">
        <div>
          <h2 className="section-title">Choose a view</h2>
          <p className="section-copy">Start with the yearly overview, then move into month and day planning as needed.</p>
        </div>
        <div className="grid">
          <article className="card feature-card">
            <div className="feature-icon">Y</div>
            <div>
              <h2>Yearly overview</h2>
              <p className="small">Quarterly OKRs, yearly goals, and month navigation.</p>
            </div>
            <div className="actions">
              <Link className="button" to={`/year/${year}`}>Open year</Link>
            </div>
          </article>
          <article className="card feature-card">
            <div className="feature-icon">M</div>
            <div>
              <h2>Month calendar</h2>
              <p className="small">Calendar layout with monthly goals and day notes.</p>
            </div>
            <div className="actions">
              <Link className="button secondary" to={`/month/${year}/${month}`}>Open month</Link>
            </div>
          </article>
          <article className="card feature-card">
            <div className="feature-icon">D</div>
            <div>
              <h2>Day todo list</h2>
              <p className="small">Add, edit, complete, and remove todos for a day.</p>
            </div>
            <div className="actions">
              <Link className="button secondary" to={`/day/${year}/${month}/${day}`}>Open day</Link>
            </div>
          </article>
        </div>
        <div className="footer">
          Tip: use the year page first, then click a month, then click a day in the calendar.
        </div>
      </section>
    </div>
  );
}
