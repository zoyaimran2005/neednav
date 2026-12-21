import Link from "next/link";
import Logo from "./components/Logo";

// The roles are only text for now. Accounts don't have a role yet.
const roles = [
  { name: "Recipient", description: "Apply for aid and track your case.", link: "/signup" },
  { name: "Donor", description: "Browse verified cases and give.", link: "/signup", highlighted: true },
  { name: "Volunteer", description: "Offer caregiving and physical aid.", link: "/signup" },
  { name: "Admin", description: "Verify cases and manage funds.", link: "/signin" },
];

export default function LandingPage() {
  return (
    <div className="page">
      {/* Top bar */}
      <header className="top-bar">
        <div className="top-bar-content">
          <Logo />
          <nav className="top-bar-actions" aria-label="Main">
            <Link href="/signin" className="button button-outline">Sign in</Link>
            <Link href="/signup" className="button button-green">Get started</Link>
          </nav>
        </div>
      </header>

      <main className="landing">
        {/* Left side: the main message */}
        <section className="hero">
          <p className="badge">Zakat · Sadaqah · Charity</p>
          <h1 className="hero-title">Verified help, delivered with dignity.</h1>
          <p className="large-text">
            Every case is checked before it reaches a donor. Give zakat or sadaqah to the cases you
            choose, or offer your time as a volunteer.
          </p>
          <div className="hero-actions">
            <Link href="/signup" className="button button-green button-large">Get started</Link>
            <Link href="/signin" className="button button-outline button-large">Sign in</Link>
          </div>
        </section>

        {/* Right side: one card per role */}
        <section className="roles" aria-label="Ways to take part">
          {roles.map((role) => (
            <article key={role.name} className={`card role-card ${role.highlighted ? "card-green" : ""}`}>
              <div>
                <h2 className="card-title">{role.name}</h2>
                <p className={role.highlighted ? "" : "muted"}>{role.description}</p>
              </div>
              <Link
                href={role.link}
                className={`button ${role.highlighted ? "button-amber" : "button-outline"}`}
                aria-label={`Continue as ${role.name}`}
              >
                Continue
              </Link>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
