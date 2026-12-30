import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { signOut } from "@/auth";
import { requireUser } from "@/lib/session";
import { capitalize } from "@/lib/options.mjs";
import Icon from "./Icon";
import Logo from "./Logo";
import Message from "./Message";

// Menu links. "roles" lists who can see each one.
const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/cases", label: "Cases" },
  { href: "/donations", label: "Donations", roles: ["donor", "admin"] },
  { href: "/volunteers", label: "Volunteers", roles: ["volunteer", "recipient", "admin"] },
  { href: "/profile", label: "Profile" },
];

// Pages add ?done=... to the address after something is saved
const doneMessages = {
  added: "Added successfully.",
  saved: "Changes saved.",
  deleted: "Deleted.",
  "no-access": "Your account doesn't have access to that page.",
};

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/signin" });
}

// "Zoya Imran" becomes "ZI"
function getInitials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

// Logo and menu on the left; role, photo, name and sign out on the right
async function TopBar() {
  const { name, image, role } = await requireUser();
  return (
    <header className="top-bar">
      <div className="top-bar-content">
        <Logo />
        <div className="account">
          <span className="badge badge-amber"><span className="badge-dot" /> {capitalize(role)}</span>
          <div className="account-person">
            {image ? (
              <Image src={image} alt="" width={36} height={36} unoptimized className="avatar" />
            ) : (
              <span className="avatar" aria-hidden="true">{getInitials(name)}</span>
            )}
            <span className="account-name">{name}</span>
          </div>
          <form action={signOutAction}>
            <button className="button button-outline"><Icon name="sign-out" /> Sign out</button>
          </form>
        </div>
      </div>
      <nav className="menu" aria-label="Main">
        {links.filter((link) => !link.roles || link.roles.includes(role)).map((link) => (
          <Link key={link.href} href={link.href} className="text-link">{link.label}</Link>
        ))}
      </nav>
    </header>
  );
}

async function DoneMessage({ searchParams }) {
  const { done } = (await searchParams) ?? {};
  if (!Object.hasOwn(doneMessages, done ?? "")) return null;
  return <Message type={done === "no-access" ? "error" : "success"}>{doneMessages[done]}</Message>;
}

// The frame around every signed-in page
export default function Shell({ children, searchParams }) {
  return (
    <div className="page">
      <Suspense fallback={<p className="dashboard" role="status">Loading...</p>}>
        <TopBar />
        <main className="dashboard">
          {searchParams && <DoneMessage searchParams={searchParams} />}
          {children}
        </main>
      </Suspense>
    </div>
  );
}
