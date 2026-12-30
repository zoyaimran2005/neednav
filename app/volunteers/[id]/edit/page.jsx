import { notFound } from "next/navigation";
import Shell from "../../../components/Shell";
import DataForm from "../../../components/DataForm";
import { requireUser } from "@/lib/session";
import { findEditableOffer } from "@/lib/offers";
import { updateOffer } from "@/lib/actions/offers";
import { offerFields } from "../../fields";

async function EditOffer({ params }) {
  const user = await requireUser("volunteer", "admin");
  const { id } = await params;
  const offer = await findEditableOffer(id, user);
  if (!offer) notFound();
  return (
    <section className="card narrow">
      <h1 className="page-title">Edit offer</h1>
      <DataForm action={updateOffer.bind(null, id)} fields={offerFields(offer)} submitLabel="Save changes" />
    </section>
  );
}

export default function EditOfferPage({ params }) {
  return <Shell><EditOffer params={params} /></Shell>;
}
