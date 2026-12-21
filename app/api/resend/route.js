import { z } from "zod";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendMail } from "@/lib/mail";

const DAY = 24 * 60 * 60 * 1000;
const MINUTE = 60 * 1000;

const schema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email") });

// Sends a new verification link to someone who signed up but hasn't verified yet
export async function POST(req) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email });

  // Links last a day, so one with almost a full day left was sent under a minute ago
  const sentJustNow = user?.verifyTokenExpiry > new Date(Date.now() + DAY - MINUTE);

  if (user?.passwordHash && !user.emailVerified && !sentJustNow) {
    user.verifyToken = crypto.randomBytes(32).toString("hex");
    user.verifyTokenExpiry = new Date(Date.now() + DAY);
    await user.save();

    const link = `${process.env.APP_URL}/api/verify?token=${user.verifyToken}`;
    try {
      await sendMail(user.email, "Verify your NeedNavigator email",
        `<p><a href="${link}">Click here to verify your email</a>. The link expires in 24 hours.</p>`);
    } catch (err) {
      console.error("Could not send the verification email:", err.message);
    }
  }

  // Same answer either way, so nobody can use this to find out who has an account
  return Response.json({ ok: true });
}
