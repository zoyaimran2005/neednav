import Donation from "@/models/Donation";
import { validId } from "@/lib/validate";

// Admins see every pledge, donors only their own
export const visibleDonations = (user) => (user.role === "admin" ? {} : { donor: user.id });

// Donors can change a pledge until an admin marks it as received
export async function findEditableDonation(id, user) {
  if (!validId(id) || user?.role !== "donor") return null;
  return Donation.findOne({ _id: id, donor: user.id, status: "pledged" }).populate("case").lean();
}
