import { notFound } from "next/navigation";
import Shell from "../../../components/Shell";
import DataForm from "../../../components/DataForm";
import { requireUser } from "@/lib/session";
import { canEditCase, findCase } from "@/lib/cases";
import { updateCase } from "@/lib/actions/cases";
import { caseFields } from "../../fields";

async function EditCase({ params }) {
  const user = await requireUser();
  const { id } = await params;
  const item = await findCase(id, user);
  if (!item || !canEditCase(item, user)) notFound();
  return (
    <section className="card narrow">
      <h1 className="page-title">Edit case</h1>
      <DataForm action={updateCase.bind(null, id)} fields={caseFields(item)} submitLabel="Save changes" />
    </section>
  );
}

export default function EditCasePage({ params }) {
  return <Shell><EditCase params={params} /></Shell>;
}
