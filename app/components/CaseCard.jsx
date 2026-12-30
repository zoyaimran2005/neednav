import Link from "next/link";
import StatusBadge from "./StatusBadge";

const colors = {
  Medical: "var(--color-primary)",
  Utility: "var(--color-tertiary)",
  Food: "var(--color-secondary)",
  Education: "var(--color-primary-hover)",
  Shelter: "var(--color-tertiary)",
};

export function CaseProgress({ item }) {
  const percent = Math.min(100, Math.round((item.raised / item.goal) * 100));
  return (
    <div style={{ "--case-color": colors[item.category] }}>
      <div className="progress" role="progressbar" aria-label="Amount pledged" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <p>
        <strong>PKR {item.raised.toLocaleString("en")}</strong>{" "}
        <span className="muted">pledged of {item.goal.toLocaleString("en")}</span>
      </p>
    </div>
  );
}

export default function CaseCard({ item }) {
  return (
    <article className="card case-card" style={{ "--case-color": colors[item.category] }}>
      <div className="case-details">
        <p className="case-badges">
          <span className="badge">{item.category}</span>
          <span className="badge badge-soft-amber">{item.giving}</span>
        </p>
        <h2 className="card-title">{item.title}</h2>
        <p className="muted">{item.city}</p>
        <StatusBadge status={item.status} />
        <CaseProgress item={item} />
      </div>
      <Link href={`/cases/${item.id}`} className="button button-green">View case</Link>
    </article>
  );
}
