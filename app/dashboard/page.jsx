import { Suspense } from "react";
import { io } from "next/cache";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import Icon from "../components/Icon";
import Logo from "../components/Logo";

// PLACEHOLDER DATA: made-up examples from the design, until roles and real cases are built
const sampleRole = "Donor";
const sampleCases = [
  { title: "Heart surgery for a father of three", type: "Medical", giving: "Zakat eligible", city: "Lahore", raised: 42000, goal: 120000, color: "var(--color-primary)" },
  { title: "Overdue electricity bill", type: "Utility", giving: "Sadaqah", city: "Karachi", raised: 14000, goal: 20000, color: "var(--color-tertiary)" },
  { title: "Monthly food & groceries", type: "Food", giving: "Zakat eligible", city: "Multan", raised: 6000, goal: 30000, color: "var(--color-secondary)" },
];

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/signin" });
}

// "Zoya Imran" becomes "ZI"
function getInitials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

// Logo on the left; role, photo, name and sign out on the right
function TopBar({ name, image }) {
  return (
    <header className="top-bar">
      <div className="top-bar-content">
        <Logo />
        <div className="account">
          <span className="badge badge-amber"><span className="badge-dot" /> {sampleRole}</span>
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
    </header>
  );
}

function WelcomeCard({ name, email }) {
  return (
    <section className="card welcome-card">
      <div className="welcome-text">
        <p className="badge"><Icon name="check" /> Verified Account</p>
        <h1 className="welcome-title">Welcome to NeedNavigator, {name.split(" ")[0]}</h1>
        <p className="large-text">
          Every case is checked before it reaches you. Browse verified Zakat and Sadaqah cases or
          offer your time as a volunteer.
        </p>
        <p className="muted">Signed in as {email}</p>
      </div>
      <a href="#cases" className="button button-green button-wide md:w-auto">
        Browse verified cases <Icon name="arrow-right" />
      </a>
    </section>
  );
}

function CaseCard({ item }) {
  const percentRaised = Math.round((item.raised / item.goal) * 100);
  return (
    <article className="card case-card" style={{ "--case-color": item.color }}>
      <div className="case-details">
        <p className="case-badges">
          <span className="badge">{item.type}</span>
          <span className="badge badge-soft-amber">{item.giving}</span>
        </p>
        <h2 className="card-title">{item.title}</h2>
        <p className="muted">{item.city} · Verified</p>
        <div className="progress" role="progressbar" aria-label="Amount raised" aria-valuenow={percentRaised} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${percentRaised}%` }} />
        </div>
        <p>
          <strong>PKR {item.raised.toLocaleString("en")}</strong>{" "}
          <span className="muted">raised of {item.goal.toLocaleString("en")}</span>
        </p>
      </div>
      {/* Turn this into a link once the case page exists */}
      <button type="button" className="button button-green" title="Coming soon" disabled>View case</button>
    </article>
  );
}

// Reads who is signed in, so it sits inside <Suspense> below
async function DashboardContent() {
  await io(); // tells Next.js to run this on every visit, not ahead of time
  const session = await auth();
  if (!session?.user) redirect("/signin");
  const { email, image } = session.user;
  const name = session.user.name || email;

  return (
    <>
      <TopBar name={name} image={image} />
      <main className="dashboard">
        <WelcomeCard name={name} email={email} />
        <section id="cases" className="cases" aria-label="Featured verified cases">
          {sampleCases.map((item) => <CaseCard key={item.title} item={item} />)}
        </section>
      </main>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="page">
      <Suspense fallback={<p className="dashboard">Loading...</p>}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
