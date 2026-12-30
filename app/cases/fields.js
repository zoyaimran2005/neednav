import { CATEGORIES, GIVING } from "@/lib/options.mjs";

// The case form, used for both adding and editing
export const caseFields = (item = {}) => [
  { label: "Title", name: "title", defaultValue: item.title, placeholder: "School fees for two sisters" },
  { label: "What is needed, and why?", name: "description", type: "textarea", defaultValue: item.description },
  { label: "Category", name: "category", type: "select", options: CATEGORIES, defaultValue: item.category },
  { label: "Type of giving", name: "giving", type: "select", options: GIVING, defaultValue: item.giving },
  { label: "City", name: "city", defaultValue: item.city },
  { label: "Amount needed (PKR)", name: "goal", inputMode: "numeric", defaultValue: item.goal, placeholder: "25000" },
];
