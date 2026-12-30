"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Message from "./Message";

// A button that runs a server action. With "confirm", it asks first.
export default function ActionButton({ action, label, confirm, look = "button-outline" }) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [working, startWorking] = useTransition();

  function run() {
    setError("");
    startWorking(async () => {
      try {
        const answer = await action();
        if (answer?.error) setError(answer.error);
        else if (answer?.goTo) router.push(answer.goTo);
      } catch {
        setError("Something went wrong. Please try again.");
      }
      setAsking(false);
    });
  }

  return (
    <div className="action">
      {asking ? (
        <div className="confirm" role="alertdialog" aria-label={confirm}>
          <p>{confirm}</p>
          <button type="button" className="button button-red" onClick={run} disabled={working}>
            {working ? "Working..." : `Yes, ${label.toLowerCase()}`}
          </button>
          <button type="button" className="button button-outline" onClick={() => setAsking(false)} disabled={working}>Cancel</button>
        </div>
      ) : (
        <button type="button" className={`button ${look}`} onClick={confirm ? () => setAsking(true) : run} disabled={working}>
          {working ? "Working..." : label}
        </button>
      )}
      {error && <Message type="error">{error}</Message>}
    </div>
  );
}
