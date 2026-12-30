import Link from "next/link";
import Shell from "../components/Shell";
import ActionButton from "../components/ActionButton";
import Filters from "../components/Filters";
import StatusBadge from "../components/StatusBadge";
import { requireUser } from "@/lib/session";
import { visibleDonations } from "@/lib/donations";
import { deleteDonation, markReceived } from "@/lib/actions/donations";
import { pick, searchFor } from "@/lib/validate";
import { CATEGORIES, DONATION_STATUSES } from "@/lib/options.mjs";
import Case from "@/models/Case";
import Donation from "@/models/Donation";
import User from "@/models/User";

async function Donations({ searchParams }) {
  const user = await requireUser("donor", "admin");
  const isAdmin = user.role === "admin";
  const params = await searchParams;
  const values = {
    q: typeof params.q === "string" ? params.q.trim() : "",
    status: pick(params.status, DONATION_STATUSES),
    category: pick(params.category, CATEGORIES),
  };

  const where = [visibleDonations(user)];
  if (values.status) where.push({ status: values.status });
  if (values.category) where.push({ case: { $in: await Case.distinct("_id", { category: values.category }) } });
  if (values.q) {
    const match = [{ case: { $in: await Case.distinct("_id", { title: searchFor(values.q) }) } }];
    if (isAdmin) match.push({ donor: { $in: await User.distinct("_id", { name: searchFor(values.q) }) } });
    where.push({ $or: match });
  }
  const donations = await Donation.find({ $and: where }).sort({ createdAt: -1 }).limit(100)
    .populate("case", "title city").populate("donor", "name").lean();
  const total = donations.reduce((sum, donation) => sum + donation.amount, 0);

  return (
    <>
      <div className="page-heading">
        <h1 className="welcome-title">{isAdmin ? "All donations" : "Your donations"}</h1>
        {!isAdmin && <Link href="/cases" className="button button-green">Find a case to support</Link>}
      </div>
      <Filters
        path="/donations"
        values={values}
        placeholder={isAdmin ? "Case title or donor name" : "Case title"}
        dropdowns={[
          { name: "status", label: "Status", options: DONATION_STATUSES },
          { name: "category", label: "Category", options: CATEGORIES },
        ]}
      />
      <p className="muted" role="status">{donations.length} found · PKR {total.toLocaleString("en")} in total</p>
      {donations.length === 0 && <p className="card empty">No donations match.</p>}
      <section className="rows" aria-label="Donations">
        {donations.map((donation) => {
          const id = donation._id.toString();
          return (
            <article key={id} className="card">
              <div className="case-details">
                <StatusBadge status={donation.status} />
                <h2 className="card-title">PKR {donation.amount.toLocaleString("en")}</h2>
                <p>
                  {donation.case ? <Link href={`/cases/${donation.case._id}`} className="text-link">{donation.case.title}</Link> : "Case removed"}
                </p>
                <p className="muted">
                  {isAdmin && `${donation.donor?.name ?? "Unknown donor"} · `}{donation.createdAt.toLocaleDateString("en-GB")}
                </p>
                {donation.message && <p className="long-text">{donation.message}</p>}
              </div>
              {donation.status === "pledged" && (
                <div className="actions">
                  {isAdmin
                    ? <ActionButton action={markReceived.bind(null, id)} label="Mark as received" confirm="Mark this pledge as received? It can't be changed after that." />
                    : <Link href={`/donations/${id}/edit`} className="button button-outline">Edit</Link>}
                  <ActionButton action={deleteDonation.bind(null, id)} label="Delete" confirm="Delete this pledge? This can't be undone." look="button-red" />
                </div>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}

export default function DonationsPage({ searchParams }) {
  return <Shell searchParams={searchParams}><Donations searchParams={searchParams} /></Shell>;
}
