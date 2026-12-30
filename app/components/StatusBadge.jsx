import { capitalize } from "@/lib/options.mjs";

const looks = { pending: "badge-soft-amber", pledged: "badge-soft-amber", rejected: "badge-red", closed: "badge-red" };

export default function StatusBadge({ status }) {
  return <span className={`badge ${looks[status] ?? ""}`}>{capitalize(status)}</span>;
}
