"use server";
import { z } from "zod";
import { refresh } from "next/cache";
import { getUser } from "@/lib/session";
import { checkForm } from "@/lib/validate";
import { canEditCase, findCase } from "@/lib/cases";
import { notify, notifyAdmins } from "@/lib/notify";
import { CATEGORIES, GIVING } from "@/lib/options.mjs";
import Case from "@/models/Case";
import Donation from "@/models/Donation";

const schema = z.object({
  title: z.string().trim().min(5, "Write a title of at least 5 characters").max(100, "Title is too long"),
  description: z.string().trim().min(20, "Describe the need in at least 20 characters").max(2000, "Description is too long"),
  category: z.enum(CATEGORIES, "Choose a category"),
  giving: z.enum(GIVING, "Choose Zakat or Sadaqah"),
  city: z.string().trim().min(2, "Enter a city").max(60, "City is too long"),
  goal: z.coerce.number("Enter the amount as a number").int("Use whole rupees").min(500, "The amount must be at least PKR 500").max(10000000, "The amount is too high"),
});

const notAllowed = { error: "You can't do that with this case." };

export async function createCase(formData) {
  const user = await getUser();
  if (user?.role !== "recipient") return { error: "Only recipients can submit a case." };
  const { data, problem } = checkForm(schema, formData);
  if (problem) return problem;
  const item = await Case.create({ ...data, createdBy: user.id });
  await notifyAdmins(`New case to check: "${item.title}".`, `/cases/${item._id}`);
  return { goTo: `/cases/${item._id}?done=added` };
}

export async function updateCase(id, formData) {
  const user = await getUser();
  const item = user && (await findCase(id, user));
  if (!item || !canEditCase(item, user)) return notAllowed;
  const { data, problem } = checkForm(schema, formData);
  if (problem) return problem;
  if (data.goal < item.raised) {
    return { error: "Please fix the highlighted fields.", fields: { goal: `PKR ${item.raised.toLocaleString("en")} is already pledged, so the amount can't be lower` } };
  }
  // A rejected case goes back to the admin after the owner changes it
  const resubmitted = user.role === "recipient" && item.status === "rejected";
  if (resubmitted) Object.assign(data, { status: "pending", adminNote: "" });
  const where = user.role === "admin" ? { _id: id } : { _id: id, status: { $ne: "verified" } };
  const { matchedCount } = await Case.updateOne(where, { $set: data }, { runValidators: true });
  if (!matchedCount) return notAllowed;
  if (resubmitted) await notifyAdmins(`Case sent again: "${data.title}".`, `/cases/${id}`);
  return { goTo: `/cases/${id}?done=saved` };
}

export async function deleteCase(id) {
  const user = await getUser();
  const item = user && (await findCase(id, user));
  if (!item || !canEditCase(item, user)) return notAllowed;
  if (await Donation.exists({ case: id })) return { error: "This case has pledges, so it can't be deleted." };
  const where = user.role === "admin" ? { _id: id } : { _id: id, status: { $ne: "verified" } };
  const { deletedCount } = await Case.deleteOne(where);
  if (!deletedCount) return notAllowed;
  return { goTo: "/cases?done=deleted" };
}

// Admin only: verify or reject, with an optional note to the recipient
const reviewSchema = z.object({
  status: z.enum(["verified", "rejected"], "Choose a decision"),
  adminNote: z.string().trim().max(300, "Keep the note under 300 characters"),
}).refine((review) => review.status !== "rejected" || review.adminNote.length >= 5, {
  path: ["adminNote"], message: "Say why the case is rejected",
});

export async function reviewCase(id, formData) {
  const user = await getUser();
  const item = user?.role === "admin" && (await findCase(id, user));
  if (!item) return notAllowed;
  const { data, problem } = checkForm(reviewSchema, formData);
  if (problem) return problem;
  if (data.status === "rejected" && item.raised > 0) return { error: "This case has pledges, so it can't be rejected." };
  await Case.updateOne({ _id: id }, { $set: data });
  await notify(item.createdBy, `Your case "${item.title}" was ${data.status}.`, `/cases/${id}`);
  refresh();
  return { success: `Case ${data.status}.` };
}
