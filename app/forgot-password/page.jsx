"use client";
import { useState } from "react";
import Link from "next/link";
import AuthPage from "../components/AuthPage";
import Message from "../components/Message";
import TextField from "../components/TextField";

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email") }),
    });
    setLoading(false);
    if (res.ok) setSent(true);
    else setError("Something went wrong. Check the email and try again.");
  }

  return (
    <AuthPage steps={["1. Forgot password", "2. Set new password"]} currentStep="1. Forgot password">
      <header className="card-heading">
        <h1 className="page-title">Forgot password</h1>
        <p className="muted">Enter your account email and we will send you a link to reset your password.</p>
      </header>

      {error && <Message type="error">{error}</Message>}

      {sent ? (
        <Message type="success">
          If that email has an account with a password, we sent a reset link. It expires in 1 hour.
        </Message>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <TextField label="Email" name="email" type="email" icon="mail" placeholder="you@example.com" autoComplete="email" required />
          <button className={`button button-green button-wide ${loading ? "button-loading" : ""}`} disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}

      <p className="centered">
        <Link href="/signin" className="text-link">Back to sign in</Link>
      </p>
    </AuthPage>
  );
}
