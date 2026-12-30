import { z } from "zod";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { sendMail } from "@/lib/mail";
import { SIGNUP_ROLES } from "@/lib/options.mjs";

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(SIGNUP_ROLES, "Choose a role"), // "admin" is refused
});

export async function POST(req) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, email, password, role } = parsed.data;

  await connectDB();
  if (await User.findOne({ email })) {
    return Response.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const verifyToken = crypto.randomBytes(32).toString("hex");
  await User.create({
    name,
    email,
    role,
    passwordHash: await bcrypt.hash(password, 12),
    provider: "credentials",
    verifyToken,
    verifyTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  });

  const link = `${process.env.APP_URL}/api/verify?token=${verifyToken}`;
  await sendMail(email, "Verify your NeedNavigator email",
    `<p>Hi ${name},</p><p><a href="${link}">Click here to verify your email</a>. The link expires in 24 hours.</p>`);

  return Response.json({ ok: true }, { status: 201 });
}