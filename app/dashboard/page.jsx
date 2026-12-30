import Link from "next/link";
import ActionButton from "../components/ActionButton";
import CaseCard from "../components/CaseCard";
import Icon from "../components/Icon";
import Shell from "../components/Shell";
import { requireUser } from "@/lib/session";
import { listCases, visibleCases } from "@/lib/cases";
import { getStats } from "@/lib/dashboard";
import { markAllRead } from "@/lib/actions/notifications";
import Notification from "@/models/Notification";

// What each role sees first
const welcome = {
  admin: { text: "Check new cases, record donations and match volunteers.", link: "/cases?status=pending", button: "Check pending cases" },
  recipient: { text: "Submit a case and follow it from checking to pledges.", link: "/cases/new", button: "Submit a case" },
  volunteer: { text: "Offer your time and skills to people who need them.", link: "/volunteers/new", button: "Add an offer" },
  donor: { text: "Every case is checked before it reaches you. Browse verified Zakat and Sadaqah cases.", link: "/cases", button: "Browse verified cases" },
};

const caseHeadings = { admin: "Cases to check", recipient: "Your latest cases" };

function WelcomeCard({ user }) {
  const { text, link, button } = welcome[user.role];
  return (
    <section className="card welcome-card">
      <div className="welcome-text">
        <p className="badge"><Icon name="check" /> Verified Account</p>
        <h1 className="welcome-title">Welcome to NeedNavigator, {user.name.split(" ")[0]}</h1>
        <p className="large-text">{text}</p>
        <p className="muted">Signed in as {user.email}</p>
      </div>
      <Link href={link} className="button button-green button-wide md:w-auto">{button} <Icon name="arrow-right" /></Link>
    </section>
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const caseFilter = user.role === "admin" ? { status: "pending" } : visibleCases(user);
  const [stats, cases, notifications] = await Promise.all([
    getStats(user),
    listCases(caseFilter, 3),
    Notification.find({ user: user.id }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return (
    <>
      <WelcomeCard user={user} />

      <section className="stats" aria-label="Your numbers">
        {stats.map(([label, value]) => (
          <div key={label} className="card">
            <p className="stat-number">{value}</p>
            <p className="muted">{label}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="page-heading">
          <h2 className="card-title">Notifications</h2>
          {notifications.some((item) => !item.read) && <ActionButton action={markAllRead} label="Mark all as read" />}
        </div>
        {notifications.length === 0 && <p className="muted">Nothing new yet.</p>}
        <div className="rows">
          {notifications.map((item) => (
            <p key={item._id.toString()} className="row">
              <Link href={item.link} className="text-link">{item.text}</Link>
              <span className="muted">{!item.read && "New · "}{item.createdAt.toLocaleDateString("en-GB")}</span>
            </p>
          ))}
        </div>
      </section>

      <div className="page-heading">
        <h2 className="page-title">{caseHeadings[user.role] ?? "Latest verified cases"}</h2>
        <Link href="/cases" className="text-link">See all</Link>
      </div>
      {cases.length === 0 && <p className="card empty">No cases here yet.</p>}
      <section className="cases" aria-label="Latest cases">
        {cases.map((item) => <CaseCard key={item.id} item={item} />)}
      </section>
    </>
  );
}

export default function DashboardPage({ searchParams }) {
  return <Shell searchParams={searchParams}><DashboardContent /></Shell>;
}
