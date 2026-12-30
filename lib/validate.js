import { isValidObjectId } from "mongoose";

// Checks a submitted form with a zod schema.
// Gives back { data } or { problem }, where problem is what the form shows.
export function checkForm(schema, formData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (parsed.success) return { data: parsed.data };
  const fields = {};
  for (const issue of parsed.error.issues) fields[issue.path[0]] ??= issue.message;
  return { problem: { error: "Please fix the highlighted fields.", fields } };
}

export const validId = (id) => typeof id === "string" && isValidObjectId(id);

// Makes typed text safe to use in a database search
export function searchFor(text) {
  return new RegExp(String(text).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

// Only accept a filter value that is one of the real choices
export const pick = (value, choices) => (choices.includes(value) ? value : undefined);
