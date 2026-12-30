"use server";
import { z } from "zod";
import { getUser } from "@/lib/session";
import { checkForm } from "@/lib/validate";
import { findEditableOffer } from "@/lib/offers";
import { notify, notifyAdmins } from "@/lib/notify";
import { OFFER_STATUSES, SKILLS } from "@/lib/options.mjs";
import VolunteerOffer from "@/models/VolunteerOffer";

const today = () => new Date(new Date().toISOString().slice(0, 10));

const schema = z.object({
  title: z.string().trim().min(5, "Write a title of at least 5 characters").max(100, "Title is too long"),
  description: z.string().trim().min(10, "Describe your offer in at least 10 characters").max(1000, "Description is too long"),
  skill: z.enum(SKILLS, "Choose a type of help"),
  city: z.string().trim().min(2, "Enter a city").max(60, "City is too long"),
  availableFrom: z.iso.date("Choose a date").transform((text) => new Date(text)),
});
const editSchema = schema.extend({ status: z.enum(OFFER_STATUSES, "Choose a status") });

const notAllowed = { error: "You can't change this offer." };
const pastDate = { error: "Please fix the highlighted fields.", fields: { availableFrom: "Choose today or a later date" } };

export async function createOffer(formData) {
  const user = await getUser();
  if (user?.role !== "volunteer") return { error: "Only volunteers can add an offer." };
  const { data, problem } = checkForm(schema, formData);
  if (problem) return problem;
  if (data.availableFrom < today()) return pastDate;
  await VolunteerOffer.create({ ...data, volunteer: user.id });
  await notifyAdmins(`New volunteer offer: "${data.title}".`, "/volunteers");
  return { goTo: "/volunteers?done=added" };
}

export async function updateOffer(id, formData) {
  const user = await getUser();
  const offer = await findEditableOffer(id, user);
  if (!offer) return notAllowed;
  const { data, problem } = checkForm(editSchema, formData);
  if (problem) return problem;
  // An old date may stay as it is, but a new one can't be in the past
  const sameDate = offer.availableFrom.toISOString().slice(0, 10) === data.availableFrom.toISOString().slice(0, 10);
  if (!sameDate && data.availableFrom < today()) return pastDate;
  await VolunteerOffer.updateOne({ _id: id }, { $set: data });
  if (user.role === "admin" && data.status !== offer.status) {
    await notify(offer.volunteer, `Your offer "${data.title}" is now ${data.status}.`, "/volunteers");
  }
  return { goTo: "/volunteers?done=saved" };
}

export async function deleteOffer(id) {
  const user = await getUser();
  const offer = await findEditableOffer(id, user);
  if (!offer) return notAllowed;
  await VolunteerOffer.deleteOne({ _id: id });
  return { goTo: "/volunteers?done=deleted" };
}
