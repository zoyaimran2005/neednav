import Shell from "../components/Shell";
import DataForm from "../components/DataForm";
import { requireUser } from "@/lib/session";
import { updateProfile } from "@/lib/actions/profile";
import { SIGNUP_ROLES, capitalize } from "@/lib/options.mjs";

async function Profile() {
  const user = await requireUser();
  const fields = [
    { label: "Full name", name: "name", defaultValue: user.name, autoComplete: "name" },
    { label: "Phone (optional)", name: "phone", type: "tel", defaultValue: user.phone, placeholder: "0300 1234567" },
    { label: "City (optional)", name: "city", defaultValue: user.city },
    { label: "About you (optional)", name: "bio", type: "textarea", defaultValue: user.bio },
  ];
  // Admins can't change their own role
  if (user.role !== "admin") {
    fields.push({
      label: "I am a", name: "role", type: "select", defaultValue: user.role,
      options: SIGNUP_ROLES.map((role) => ({ value: role, label: capitalize(role) })),
    });
  }
  return (
    <section className="card narrow">
      <header>
        <h1 className="page-title">Your profile</h1>
        <p className="muted">{user.email} · {capitalize(user.role)} · Joined {user.createdAt?.toLocaleDateString("en-GB")}</p>
      </header>
      <DataForm action={updateProfile} fields={fields} submitLabel="Save profile" />
    </section>
  );
}

export default function ProfilePage() {
  return <Shell><Profile /></Shell>;
}
