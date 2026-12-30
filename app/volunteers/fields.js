import { OFFER_STATUSES, SKILLS, capitalize } from "@/lib/options.mjs";

// The offer form, used for both adding and editing. Status only shows when editing.
export function offerFields(offer) {
  const fields = [
    { label: "Title", name: "title", placeholder: "Hospital trips in Lahore", defaultValue: offer?.title },
    { label: "What can you do?", name: "description", type: "textarea", defaultValue: offer?.description },
    { label: "Type of help", name: "skill", type: "select", options: SKILLS, defaultValue: offer?.skill },
    { label: "City", name: "city", defaultValue: offer?.city },
    { label: "Available from", name: "availableFrom", type: "date", defaultValue: offer?.availableFrom.toISOString().slice(0, 10) },
  ];
  if (offer) {
    fields.push({ label: "Status", name: "status", type: "select", defaultValue: offer.status,
      options: OFFER_STATUSES.map((status) => ({ value: status, label: capitalize(status) })) });
  }
  return fields;
}
