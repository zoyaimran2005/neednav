import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET(req) {
  const token = new URL(req.url).searchParams.get("token");
  await connectDB();
  const user = await User.findOne({ verifyToken: token, verifyTokenExpiry: { $gt: new Date() } });
  if (!token || !user) redirect("/signin?error=invalid-link");

  user.emailVerified = new Date();
  user.verifyToken = undefined;
  user.verifyTokenExpiry = undefined;
  await user.save();
  redirect("/verify-email?verified=1");
}