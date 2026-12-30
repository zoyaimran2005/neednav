import Link from "next/link";
import Shell from "../components/Shell";
import ActionButton from "../components/ActionButton";
import Filters from "../components/Filters";
import StatusBadge from "../components/StatusBadge";
import { requireUser } from "@/lib/session";
import { visibleOffers } from "@/lib/offers";
import { deleteOffer } from "@/lib/actions/offers";
import { pick, searchFor } from "@/lib/validate";
import { OFFER_STATUSES, SKILLS } from "@/lib/options.mjs";
import VolunteerOffer from "@/models/VolunteerOffer";
import "@/models/User"; // needed to look up the volunteer's name

const headings = { admin: "All volunteer offers", volunteer: "Your offers" };

async function Offers({ searchParams }) {
  const user = await requireUser("volunteer", "recipient", "admin");
  const canEdit = user.role !== "recipient";
  const params = await searchParams;
  const values = {
    q: typeof params.q === "string" ? params.q.trim() : "",
    skill: pick(params.skill, SKILLS),
    status: canEdit ? pick(params.status, OFFER_STATUSES) : undefined,
  };

  const where = [visibleOffers(user)];
  if (values.q) where.push({ $or: ["title", "description", "city"].map((key) => ({ [key]: searchFor(values.q) })) });
  for (const key of ["skill", "status"]) if (values[key]) where.push({ [key]: values[key] });
  const offers = await VolunteerOffer.find({ $and: where }).sort({ createdAt: -1 }).limit(100).populate("volunteer", "name").lean();

  const dropdowns = [{ name: "skill", label: "Type of help", options: SKILLS }];
  if (canEdit) dropdowns.push({ name: "status", label: "Status", options: OFFER_STATUSES });

  return (
    <>
      <div className="page-heading">
        <h1 className="welcome-title">{headings[user.role] ?? "Volunteers ready to help"}</h1>
        {user.role === "volunteer" && <Link href="/volunteers/new" className="button button-green">Add an offer</Link>}
      </div>
      <Filters path="/volunteers" values={values} placeholder="Title, description or city" dropdowns={dropdowns} />
      <p className="muted" role="status">{offers.length} {offers.length === 1 ? "offer" : "offers"} found</p>
      {offers.length === 0 && <p className="card empty">No offers match.</p>}
      <section className="cases" aria-label="Volunteer offers">
        {offers.map((offer) => {
          const id = offer._id.toString();
          return (
            <article key={id} className="card case-card" style={{ "--case-color": "var(--color-secondary)" }}>
              <div className="case-details">
                <p className="case-badges"><span className="badge">{offer.skill}</span><StatusBadge status={offer.status} /></p>
                <h2 className="card-title">{offer.title}</h2>
                <p className="muted">{offer.volunteer?.name} · {offer.city} · From {offer.availableFrom.toLocaleDateString("en-GB")}</p>
                <p className="long-text">{offer.description}</p>
              </div>
              {canEdit && (
                <div className="actions">
                  <Link href={`/volunteers/${id}/edit`} className="button button-outline">Edit</Link>
                  <ActionButton action={deleteOffer.bind(null, id)} label="Delete" confirm="Delete this offer? This can't be undone." look="button-red" />
                </div>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}

export default function VolunteersPage({ searchParams }) {
  return <Shell searchParams={searchParams}><Offers searchParams={searchParams} /></Shell>;
}
