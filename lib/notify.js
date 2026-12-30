import Notification from "@/models/Notification";
import User from "@/models/User";

// Leave a message on one user's dashboard
export async function notify(user, text, link) {
  await Notification.create({ user, text, link });
}

export async function notifyAdmins(text, link) {
  const admins = await User.find({ role: "admin" }).select("_id");
  await Notification.insertMany(admins.map((admin) => ({ user: admin._id, text, link })));
}
