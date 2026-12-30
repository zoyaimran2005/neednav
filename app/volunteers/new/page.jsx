import Shell from "../../components/Shell";
import DataForm from "../../components/DataForm";
import { requireUser } from "@/lib/session";
import { createOffer } from "@/lib/actions/offers";
import { offerFields } from "../fields";

async function NewOffer() {
  await requireUser("volunteer");
  return (
    <section className="card narrow">
      <h1 className="page-title">Offer your help</h1>
      <DataForm action={createOffer} fields={offerFields()} submitLabel="Add offer" />
    </section>
  );
}

export default function NewOfferPage() {
  return <Shell><NewOffer /></Shell>;
}
