"use server";
import { z } from "zod";
import { refresh } from "next/cache";
import { getUser } from "@/lib/session";
import { checkForm, validId } from "@/lib/validate";
import { findCase, getRaised } from "@/lib/cases";
import { findEditableDonation, visibleDonations } from "@/lib/donations";
import { notify } from "@/lib/notify";
import Donation from "@/models/Donation";

const schema = z.object({
  amount: z.coerce.number("Enter the amount as a number").int("Use whole rupees").min(100, "The smallest pledge is PKR 100"),
  message: z.string().trim().max(300, "Keep the message under 300 characters"),
});

const notAllowed = { error: "This pledge can't be changed." };
const tooMuch = (left) => ({
  error: "Please fix the highlighted fields.",
  fields: { amount: left > 0 ? `Only PKR ${left.toLocaleString("en")} is still needed` : "This case is already fully pledged" },
});

export async function createDonation(caseId, formData) {
  const user = await getUser();
  if (user?.role !== "donor") return { error: "Only donors can pledge." };
  const item = await findCase(caseId, user); // donors only find verified cases
  if (!item) return { error: "This case isn't open for pledges." };
  const { data, problem } = checkForm(schema, formData);
  if (problem) return problem;
  const left = item.goal - item.raised;
  if (data.amount > left) return tooMuch(left);
  await Donation.create({ ...data, case: caseId, donor: user.id });
  await notify(item.createdBy, `Someone pledged PKR ${data.amount.toLocaleString("en")} to "${item.title}".`, `/cases/${caseId}`);
  return { goTo: "/donations?done=added" };
}

export async function updateDonation(id, formData) {
  const user = await getUser();
  const donation = await findEditableDonation(id, user);
  if (!donation?.case) return notAllowed;
  const { data, problem } = checkForm(schema, formData);
  if (problem) return problem;
  const raised = await getRaised([donation.case._id]);
  const left = donation.case.goal - (raised[donation.case._id.toString()] ?? 0) + donation.amount;
  if (data.amount > left) return tooMuch(left);
  const { matchedCount } = await Donation.updateOne({ _id: id, donor: user.id, status: "pledged" }, { $set: data });
  return matchedCount ? { goTo: "/donations?done=saved" } : notAllowed;
}

export async function deleteDonation(id) {
  const user = await getUser();
  if (!validId(id) || !["donor", "admin"].includes(user?.role)) return notAllowed;
  const { deletedCount } = await Donation.deleteOne({ $and: [{ _id: id, status: "pledged" }, visibleDonations(user)] });
  return deletedCount ? { goTo: "/donations?done=deleted" } : notAllowed;
}

// Admin only: the money arrived outside the app
export async function markReceived(id) {
  const user = await getUser();
  if (!validId(id) || user?.role !== "admin") return notAllowed;
  const donation = await Donation.findOneAndUpdate({ _id: id, status: "pledged" }, { status: "received" });
  if (!donation) return notAllowed;
  await notify(donation.donor, `Your pledge of PKR ${donation.amount.toLocaleString("en")} was received. Thank you!`, "/donations");
  refresh();
  return {};
}
