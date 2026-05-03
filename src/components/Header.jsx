import { Link } from "react-router-dom";

export default function Header({ title, subtitle, year }) {
  const homePath = year ? `/?year=${year}` : "/";

  return (
    <header>
      <div className="wrap">
        <div>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
        <div>
          <Link id="homeLink" className="link-btn secondary" to={homePath}>Home</Link>
        </div>
      </div>
    </header>
  );
}
