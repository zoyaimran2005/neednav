import Shell from "../../components/Shell";
import DataForm from "../../components/DataForm";
import { requireUser } from "@/lib/session";
import { createCase } from "@/lib/actions/cases";
import { caseFields } from "../fields";

async function NewCase() {
  await requireUser("recipient");
  return (
    <section className="card narrow">
      <header>
        <h1 className="page-title">Submit a case</h1>
        <p className="muted">An admin checks every case before donors can see it.</p>
      </header>
      <DataForm action={createCase} fields={caseFields()} submitLabel="Submit case" />
    </section>
  );
}

export default function NewCasePage() {
  return <Shell><NewCase /></Shell>;
}
