import Link from "next/link";
import Shell from "../components/Shell";
import CaseCard from "../components/CaseCard";
import Filters from "../components/Filters";
import { requireUser } from "@/lib/session";
import { listCases, visibleCases } from "@/lib/cases";
import { pick, searchFor } from "@/lib/validate";
import { CATEGORIES, GIVING, CASE_STATUSES } from "@/lib/options.mjs";

const headings = { admin: "All cases", recipient: "Your cases" };

async function Cases({ searchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const seesAllStatuses = user.role === "admin" || user.role === "recipient";
  const values = {
    q: typeof params.q === "string" ? params.q.trim() : "",
    category: pick(params.category, CATEGORIES),
    giving: pick(params.giving, GIVING),
    status: seesAllStatuses ? pick(params.status, CASE_STATUSES) : undefined,
  };

  const where = [visibleCases(user)];
  if (values.q) where.push({ $or: ["title", "description", "city"].map((key) => ({ [key]: searchFor(values.q) })) });
  for (const key of ["category", "giving", "status"]) if (values[key]) where.push({ [key]: values[key] });
  const cases = await listCases({ $and: where });

  const dropdowns = [
    { name: "category", label: "Category", options: CATEGORIES },
    { name: "giving", label: "Type of giving", options: GIVING },
  ];
  if (seesAllStatuses) dropdowns.push({ name: "status", label: "Status", options: CASE_STATUSES });

  return (
    <>
      <div className="page-heading">
        <h1 className="welcome-title">{headings[user.role] ?? "Verified cases"}</h1>
        {user.role === "recipient" && <Link href="/cases/new" className="button button-green">Submit a case</Link>}
      </div>
      <Filters path="/cases" values={values} placeholder="Title, description or city" dropdowns={dropdowns} />
      <p className="muted" role="status">{cases.length} {cases.length === 1 ? "case" : "cases"} found</p>
      {cases.length === 0 && <p className="card empty">No cases match. Try clearing the search.</p>}
      <section className="cases" aria-label="Cases">
        {cases.map((item) => <CaseCard key={item.id} item={item} />)}
      </section>
    </>
  );
}

export default function CasesPage({ searchParams }) {
  return <Shell searchParams={searchParams}><Cases searchParams={searchParams} /></Shell>;
}
