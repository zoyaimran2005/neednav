import { Suspense } from "react";
import Link from "next/link";
import AuthPage from "../components/AuthPage";
import Icon from "../components/Icon";
import Message from "../components/Message";
import ResendLink from "../components/ResendLink";

const steps = ["Check your inbox", "Email verified"];

// Shown right after signing up
function CheckYourInbox({ email }) {
  return (
    <AuthPage steps={steps} currentStep="Check your inbox" centered>
      <span className="round-icon"><Icon name="mail" /></span>
      <header className="card-heading">
        <h1 className="page-title">Check your inbox</h1>
        <p className="muted">We sent a verification link to</p>
        <p className="email-chip">{email || "your email"}</p>
      </header>
      <ResendLink email={email} />
    </AuthPage>
  );
}

// Shown after clicking the link in the email
function EmailVerified() {
  return (
    <AuthPage steps={steps} currentStep="Email verified" centered>
      <span className="round-icon round-icon-green"><Icon name="check" /></span>
      <header className="card-heading">
        <h1 className="page-title">Email verified</h1>
        <p className="muted">Your email address has been verified. Your account is now active.</p>
      </header>
      <Message type="success">You can now sign in to NeedNavigator.</Message>
      <Link href="/signin" className="button button-green button-wide">
        Continue to sign in <Icon name="arrow-right" />
      </Link>
    </AuthPage>
  );
}

// Picks which of the two to show, from the page's URL
async function VerifyEmailContent({ searchParams }) {
  const { email, verified } = await searchParams;
  return verified ? <EmailVerified /> : <CheckYourInbox email={email} />;
}

export default function VerifyEmailPage({ searchParams }) {
  return (
    <Suspense fallback={<AuthPage centered>Loading...</AuthPage>}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}
