import Case from "@/models/Case";
import Donation from "@/models/Donation";
import { validId } from "@/lib/validate";

// Which cases a user may see: admins all, recipients their own, everyone else only verified ones
export function visibleCases(user) {
  if (user.role === "admin") return {};
  if (user.role === "recipient") return { createdBy: user.id };
  return { status: "verified" };
}

// Adds up the pledges for each case: { caseId: amount }
export async function getRaised(caseIds) {
  const totals = await Donation.aggregate([
    { $match: { case: { $in: caseIds } } },
    { $group: { _id: "$case", total: { $sum: "$amount" } } },
  ]);
  return Object.fromEntries(totals.map((row) => [row._id.toString(), row.total]));
}

// Cases ready to show on a card, newest first
export async function listCases(where, limit = 100) {
  const found = await Case.find(where).sort({ createdAt: -1 }).limit(limit).lean();
  const raised = await getRaised(found.map((item) => item._id));
  return found.map((item) => ({ ...item, id: item._id.toString(), raised: raised[item._id.toString()] ?? 0 }));
}

// One case, or null if it doesn't exist or this user may not see it
export async function findCase(id, user) {
  if (!validId(id)) return null;
  const [item] = await listCases({ $and: [{ _id: id }, visibleCases(user)] }, 1);
  return item ?? null;
}

// Owners can change a case until it is verified. Admins always can.
export const canEditCase = (item, user) =>
  user.role === "admin" || (user.role === "recipient" && item.createdBy.toString() === user.id && item.status !== "verified");
