import mongoose from "mongoose";
import Case from "@/models/Case";
import Donation from "@/models/Donation";
import User from "@/models/User";
import VolunteerOffer from "@/models/VolunteerOffer";
import { getRaised } from "@/lib/cases";

const money = (amount) => `PKR ${amount.toLocaleString("en")}`;

// Total amount of the donations that match
async function sumDonations(where) {
  const [row] = await Donation.aggregate([{ $match: where }, { $group: { _id: null, total: { $sum: "$amount" } } }]);
  return row?.total ?? 0;
}

// The four numbers at the top of the dashboard, counted live from the database
export async function getStats(user) {
  const me = new mongoose.Types.ObjectId(user.id); // aggregate() needs a real ObjectId

  if (user.role === "admin") {
    const [people, pending, verified, received] = await Promise.all([
      User.countDocuments(), Case.countDocuments({ status: "pending" }), Case.countDocuments({ status: "verified" }), sumDonations({ status: "received" }),
    ]);
    return [["Users", people], ["Cases to check", pending], ["Verified cases", verified], ["Donations received", money(received)]];
  }
  if (user.role === "recipient") {
    const mine = await Case.find({ createdBy: me }).select("status").lean();
    const raised = Object.values(await getRaised(mine.map((item) => item._id))).reduce((sum, amount) => sum + amount, 0);
    const count = (status) => mine.filter((item) => item.status === status).length;
    return [["Your cases", mine.length], ["Being checked", count("pending")], ["Verified", count("verified")], ["Pledged to you", money(raised)]];
  }
  if (user.role === "volunteer") {
    const count = (where) => VolunteerOffer.countDocuments({ volunteer: me, ...where });
    const [all, open, matched, verified] = await Promise.all([
      count({}), count({ status: "open" }), count({ status: "matched" }), Case.countDocuments({ status: "verified" }),
    ]);
    return [["Your offers", all], ["Open", open], ["Matched", matched], ["Verified cases", verified]];
  }
  const [pledges, total, received, verified] = await Promise.all([
    Donation.countDocuments({ donor: me }), sumDonations({ donor: me }), sumDonations({ donor: me, status: "received" }), Case.countDocuments({ status: "verified" }),
  ]);
  return [["Your pledges", pledges], ["Total pledged", money(total)], ["Received", money(received)], ["Verified cases", verified]];
}
