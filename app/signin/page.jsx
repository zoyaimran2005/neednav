"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import AuthPage from "../components/AuthPage";
import GoogleButton from "../components/GoogleButton";
import Icon from "../components/Icon";
import Message from "../components/Message";
import TextField from "../components/TextField";

// Other pages send people here with a note in the URL, like /signin?reset=1
function MessageFromLink() {
  const params = useSearchParams();
  if (params.get("reset")) {
    return <Message type="success">Password changed. Sign in with your new password.</Message>;
  }
  if (params.get("error") === "invalid-link") {
    return <Message type="error">That verification link is invalid or has expired.</Message>;
  }
  if (params.get("error")) {
    return <Message type="error">Sign in didn&apos;t work. Please try again.</Message>;
  }
  return null;
}

export default function SignInPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
    setLoading(false);
    if (res?.code === "not_verified") setError("Please verify your email first. Check your inbox.");
    else if (res?.error) setError("Wrong email or password");
    // A full page load, so nothing from a previous account stays on screen
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign("/dashboard");
  }

  return (
    <AuthPage>
      <header className="card-heading">
        <h1 className="page-title">Welcome back</h1>
        <p className="muted">Sign in to your NeedNavigator account.</p>
      </header>

      {error ? (
        <Message type="error">{error}</Message>
      ) : (
        <Suspense fallback={null}>
          <MessageFromLink />
        </Suspense>
      )}

      {/* Email and password form */}
      <form className="form" onSubmit={handleSubmit}>
        <TextField label="Email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />

        <div className="field">
          <div className="field-heading">
            <label htmlFor="password">Password</label>
            <Link href="/forgot-password" className="text-link">Forgot password?</Link>
          </div>
          <div className="field-box">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              className="has-right-button"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="show-password"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
            >
              <Icon name={showPassword ? "eye-off" : "eye"} />
            </button>
          </div>
        </div>

        <button className={`button button-green button-wide ${loading ? "button-loading" : ""}`} disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="or-divider">or</p>
      <GoogleButton />

      <p className="muted centered">
        Don&apos;t have an account? <Link href="/signup" className="text-link">Sign up</Link>
      </p>
    </AuthPage>
  );
}
