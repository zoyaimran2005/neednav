import { notFound } from "next/navigation";
import Shell from "../../../components/Shell";
import DataForm from "../../../components/DataForm";
import { requireUser } from "@/lib/session";
import { findEditableDonation } from "@/lib/donations";
import { updateDonation } from "@/lib/actions/donations";
import { donationFields } from "../../fields";

async function EditDonation({ params }) {
  const user = await requireUser("donor");
  const { id } = await params;
  const donation = await findEditableDonation(id, user);
  if (!donation?.case) notFound();
  return (
    <section className="card narrow">
      <header>
        <h1 className="page-title">Edit your pledge</h1>
        <p className="muted">{donation.case.title}</p>
      </header>
      <DataForm action={updateDonation.bind(null, id)} fields={donationFields(donation)} submitLabel="Save changes" />
    </section>
  );
}

export default function EditDonationPage({ params }) {
  return <Shell><EditDonation params={params} /></Shell>;
}
