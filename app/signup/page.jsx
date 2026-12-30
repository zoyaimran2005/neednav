"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthPage from "../components/AuthPage";
import GoogleButton from "../components/GoogleButton";
import Message from "../components/Message";
import TextField from "../components/TextField";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [passwordsDiffer, setPasswordsDiffer] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setPasswordsDiffer(false);
    const form = new FormData(e.currentTarget);
    if (form.get("password") !== form.get("confirm")) {
      setPasswordsDiffer(true);
      return setError("Passwords do not match. Please re-enter your confirmation password.");
    }
    setLoading(true);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    router.push(`/verify-email?email=${encodeURIComponent(form.get("email"))}`);
  }

  return (
    <AuthPage>
      <header className="card-heading">
        <h1 className="page-title">Create your account</h1>
        <p className="muted">Join as a donor, volunteer, or recipient to get started.</p>
      </header>

      {error && <Message type="error">{error}</Message>}

      {/* Sign-up form */}
      <form className="form" onSubmit={handleSubmit}>
        <TextField label="Full name" name="name" type="text" placeholder="Enter your full name" autoComplete="name" required />
        <TextField label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
        <div className="field">
          <label htmlFor="role">I want to join as a</label>
          <select id="role" name="role" defaultValue="donor">
            <option value="donor">Donor</option>
            <option value="recipient">Recipient</option>
            <option value="volunteer">Volunteer</option>
          </select>
        </div>
        <TextField label="Password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
        <TextField
          label="Confirm password"
          name="confirm"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={passwordsDiffer ? "Passwords do not match." : ""}
          required
        />
        <button className={`button button-green button-wide ${loading ? "button-loading" : ""}`} disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </button>
      </form>

      <p className="or-divider">or</p>
      <GoogleButton />

      <p className="muted centered">
        Already have an account? <Link href="/signin" className="text-link">Sign in</Link>
      </p>
    </AuthPage>
  );
}
