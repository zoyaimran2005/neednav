import Logo from "./Logo";

// The frame shared by sign in, sign up, verify email and the password pages:
// logo on top, optional two-step bar, then a white card with the page's content.
export default function AuthPage({ steps, currentStep, centered, children }) {
  return (
    <main className="page auth-page">
      <Logo />
      {steps && (
        <ol className="steps">
          {steps.map((step) => (
            <li key={step} aria-current={step === currentStep ? "step" : undefined}>{step}</li>
          ))}
        </ol>
      )}
      <section className={`card auth-card ${centered ? "auth-card-centered" : ""}`}>{children}</section>
    </main>
  );
}
