import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// The signed-in user, fresh from the database, so a role change works at once.
// Returns null when nobody is signed in.
export const getUser = cache(async () => {
  await io(); // tells Next.js to run this on every visit, not ahead of time
  const session = await auth();
  if (!session?.user?.id) return null;
  await connectDB();
  const user = await User.findById(session.user.id);
  if (!user) return null;
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role || "donor",
    phone: user.phone || "",
    city: user.city || "",
    bio: user.bio || "",
    createdAt: user.createdAt,
  };
});

// For private pages. Sends people away if they are signed out or have the wrong role.
export async function requireUser(...roles) {
  const user = await getUser();
  if (!user) redirect("/signin");
  if (roles.length && !roles.includes(user.role)) redirect("/dashboard?done=no-access");
  return user;
}
