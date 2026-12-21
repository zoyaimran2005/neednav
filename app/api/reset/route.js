import { z } from "zod";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

const schema = z.object({
  token: z.string().min(1, "This link is invalid or expired"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { token, password } = parsed.data;

  await connectDB();
  const user = await User.findOne({ resetToken: token, resetTokenExpiry: { $gt: new Date() } });
  if (!user) {
    return Response.json({ error: "This link is invalid or expired" }, { status: 400 });
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();
  return Response.json({ ok: true });
}
