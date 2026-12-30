import VolunteerOffer from "@/models/VolunteerOffer";
import { validId } from "@/lib/validate";

// Admins see all offers, volunteers their own, recipients the open ones
export function visibleOffers(user) {
  if (user.role === "admin") return {};
  if (user.role === "volunteer") return { volunteer: user.id };
  return { status: "open" };
}

// Volunteers can change their own offers, admins any offer
export async function findEditableOffer(id, user) {
  if (!validId(id) || !["volunteer", "admin"].includes(user?.role)) return null;
  return VolunteerOffer.findOne({ $and: [{ _id: id }, visibleOffers(user)] }).lean();
}
