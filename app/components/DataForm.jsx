"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Message from "./Message";

// One input, dropdown or text box, with its label and error
function Field({ field, error }) {
  const { label, name, type = "text", options, defaultValue, ...rest } = field;
  const shared = {
    id: name,
    name,
    defaultValue,
    "aria-invalid": error ? "true" : undefined,
    "aria-describedby": error ? `${name}-error` : undefined,
    ...rest,
  };
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {type === "select" && (
        <select {...shared}>
          {options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
        </select>
      )}
      {type === "textarea" && <textarea rows={4} {...shared} />}
      {type !== "select" && type !== "textarea" && <input type={type} {...shared} />}
      {error && <p id={`${name}-error`} className="field-error">{error}</p>}
    </div>
  );
}

// A form that sends its values to a server action and shows what happened.
// The action returns { success }, { error, fields } or { goTo }.
export default function DataForm({ action, fields, submitLabel }) {
  const router = useRouter();
  const [result, setResult] = useState({});
  const [saving, startSaving] = useTransition();

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setResult({});
    startSaving(async () => {
      try {
        const answer = await action(formData);
        if (answer.goTo) {
          form.reset(); // so the form is empty if the person comes back to it
          router.push(answer.goTo);
        } else setResult(answer);
      } catch {
        setResult({ error: "Something went wrong. Check your connection and try again." });
      }
    });
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {result.error && <Message type="error">{result.error}</Message>}
      {result.success && <Message type="success">{result.success}</Message>}
      {fields.map((field) => <Field key={field.name} field={field} error={result.fields?.[field.name]} />)}
      <button className={`button button-green ${saving ? "button-loading" : ""}`} disabled={saving}>
        {saving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
