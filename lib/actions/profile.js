"use server";
import { z } from "zod";
import { refresh } from "next/cache";
import { getUser } from "@/lib/session";
import { checkForm } from "@/lib/validate";
import { SIGNUP_ROLES } from "@/lib/options.mjs";
import User from "@/models/User";

const schema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80, "Name is too long"),
  phone: z.string().trim().regex(/^(\+?[0-9 -]{7,20})?$/, "Enter a valid phone number, or leave it empty"),
  city: z.string().trim().max(60, "City is too long"),
  bio: z.string().trim().max(300, "Keep this under 300 characters"),
  role: z.enum(SIGNUP_ROLES, "Choose a role").optional(),
});

export async function updateProfile(formData) {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  const { data, problem } = checkForm(schema, formData);
  if (problem) return problem;
  if (user.role === "admin") delete data.role; // admins stay admins
  await User.updateOne({ _id: user.id }, { $set: data });
  refresh();
  return { success: "Profile saved." };
}
