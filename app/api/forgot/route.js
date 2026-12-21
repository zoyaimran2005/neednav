import { z } from "zod";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendMail } from "@/lib/mail";

const schema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email") });

export async function POST(req) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email });
  if (user?.passwordHash) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetToken = token;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const link = `${process.env.APP_URL}/reset-password?token=${token}`;
    try {
      await sendMail(user.email, "Reset your NeedNavigator password",
        `<p><a href="${link}">Click here to choose a new password</a>. The link expires in 1 hour. If you didn't ask for this, ignore this email.</p>`);
    } catch (err) {
      console.error("Could not send the reset email:", err.message);
    }
  }

  // Same answer either way, so nobody can use this to find out who has an account
  return Response.json({ ok: true });
}
