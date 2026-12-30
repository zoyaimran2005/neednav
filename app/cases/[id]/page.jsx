import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "../../components/Shell";
import ActionButton from "../../components/ActionButton";
import DataForm from "../../components/DataForm";
import Message from "../../components/Message";
import StatusBadge from "../../components/StatusBadge";
import { CaseProgress } from "../../components/CaseCard";
import { requireUser } from "@/lib/session";
import { canEditCase, findCase } from "@/lib/cases";
import { deleteCase, reviewCase } from "@/lib/actions/cases";
import { createDonation } from "@/lib/actions/donations";
import { donationFields } from "../../donations/fields";

async function CaseDetails({ params }) {
  const user = await requireUser();
  const { id } = await params;
  const item = await findCase(id, user);
  if (!item) notFound();

  return (
    <>
      <Link href="/cases" className="text-link">Back to cases</Link>
      <article className="card">
        <p className="case-badges">
          <span className="badge">{item.category}</span>
          <span className="badge badge-soft-amber">{item.giving}</span>
          <StatusBadge status={item.status} />
        </p>
        <h1 className="welcome-title">{item.title}</h1>
        <p className="muted">{item.city} · Submitted {item.createdAt.toLocaleDateString("en-GB")}</p>
        <p className="large-text long-text">{item.description}</p>
        <CaseProgress item={item} />
        {item.adminNote && <Message type="info">Note from the admin: {item.adminNote}</Message>}
        {canEditCase(item, user) && (
          <div className="actions">
            <Link href={`/cases/${id}/edit`} className="button button-outline">Edit</Link>
            <ActionButton action={deleteCase.bind(null, id)} label="Delete" confirm="Delete this case? This can't be undone." look="button-red" />
          </div>
        )}
      </article>

      {user.role === "donor" && item.raised < item.goal && (
        <section className="card">
          <header>
            <h2 className="card-title">Pledge to this case</h2>
            <p className="muted">PKR {(item.goal - item.raised).toLocaleString("en")} is still needed. No payment is taken in the app.</p>
          </header>
          <DataForm action={createDonation.bind(null, id)} fields={donationFields()} submitLabel="Pledge" />
        </section>
      )}
      {user.role === "donor" && item.raised >= item.goal && <Message type="success">This case is fully pledged. Thank you!</Message>}

      {user.role === "admin" && (
        <section className="card">
          <h2 className="card-title">Check this case</h2>
          <DataForm
            action={reviewCase.bind(null, id)}
            submitLabel="Save decision"
            fields={[
              { label: "Decision", name: "status", type: "select", defaultValue: item.status, options: [
                { value: "pending", label: "Choose a decision" }, { value: "verified", label: "Verify" }, { value: "rejected", label: "Reject" },
              ] },
              { label: "Note to the recipient (needed if you reject)", name: "adminNote", type: "textarea", defaultValue: item.adminNote },
            ]}
          />
        </section>
      )}
    </>
  );
}

export default function CasePage({ params, searchParams }) {
  return <Shell searchParams={searchParams}><CaseDetails params={params} /></Shell>;
}
