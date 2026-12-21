"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthPage from "../components/AuthPage";
import Message from "../components/Message";
import TextField from "../components/TextField";

// Reads ?token=... from the URL, so it sits inside <Suspense> below
function NewPasswordForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    if (form.get("password") !== form.get("confirm")) return setError("Passwords do not match.");
    setLoading(true);
    const res = await fetch("/api/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password: form.get("password") }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    router.push("/signin?reset=1");
  }

  return (
    <>
      {error && (
        <Message type="error">
          {error}{" "}
          {error.includes("link") && <Link href="/forgot-password" className="underline">Ask for a new one</Link>}
        </Message>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <TextField label="New password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
        <TextField label="Confirm new password" name="confirm" type="password" placeholder="Re-enter your new password" autoComplete="new-password" required />
        <button className={`button button-green button-wide ${loading ? "button-loading" : ""}`} disabled={loading}>
          {loading ? "Saving..." : "Update password"}
        </button>
      </form>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthPage steps={["1. Forgot password", "2. Set new password"]} currentStep="2. Set new password">
      <header className="card-heading">
        <h1 className="page-title">Set new password</h1>
        <p className="muted">Choose a strong password of at least 8 characters for your NeedNavigator account.</p>
      </header>

      <Suspense fallback={<p>Loading...</p>}>
        <NewPasswordForm />
      </Suspense>

      <p className="centered">
        <Link href="/signin" className="text-link">Back to sign in</Link>
      </p>
    </AuthPage>
  );
}
