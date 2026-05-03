export default function StatGrid({ stats, single = false }) {
  return (
    <div className={`stats${single ? " stats-single" : ""}`}>
      {stats.map(stat => (
        <div className="stat" key={stat.label}>
          <strong>{stat.value}</strong>
          <span className="small">{stat.label}</span>
        </div>
      ))}
    </div>
  );
}
