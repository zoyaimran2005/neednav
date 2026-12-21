"use client";
import { useState } from "react";
import Link from "next/link";
import Message from "./Message";

// The info box and "Resend link" button on the verify-email page
export default function ResendLink({ email }) {
  const [status, setStatus] = useState("Open the link in your email to activate your account. Check your spam folder if you don't see it.");
  const [loading, setLoading] = useState(false);

  async function handleResend() {
    setLoading(true);
    const res = await fetch("/api/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    setStatus(
      res.ok
        ? "If this account still needs verifying, a new link is on its way. You can ask for one link a minute."
        : "We couldn't send a new link. Please try again."
    );
  }

  return (
    <>
      <Message type="info">{status}</Message>
      <div className="stacked-actions">
        {email && (
          <button type="button" className={`button button-green button-wide ${loading ? "button-loading" : ""}`} onClick={handleResend} disabled={loading}>
            {loading ? "Sending..." : "Resend link"}
          </button>
        )}
        <Link href="/signin" className="text-link">Back to sign in</Link>
      </div>
    </>
  );
}
