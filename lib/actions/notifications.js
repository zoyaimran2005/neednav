"use server";
import { refresh } from "next/cache";
import { getUser } from "@/lib/session";
import Notification from "@/models/Notification";

export async function markAllRead() {
  const user = await getUser();
  if (!user) return { error: "Please sign in again." };
  await Notification.updateMany({ user: user.id, read: false }, { read: true });
  refresh();
  return {};
}
