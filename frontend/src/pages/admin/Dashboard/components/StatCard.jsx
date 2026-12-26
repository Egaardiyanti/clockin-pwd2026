import Icon from "./Icon";

export default function StatCard({ title, value, icon, color, change }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon name={icon} size={26} />
      </div>
      <div>
        <p>{title}</p>
        <strong>{value}</strong>
      </div>
      {change !== undefined && <small>
        <b className={change ? "up" : ""}>
          {change ? `↑ +${change.toLocaleString("id-ID")}%` : "→ 0%"}
        </b>{" "}
        dari bulan lalu
      </small>}
    </div>
  );
}
