// The fixed choices used by the database, the forms and the filters
export const ROLES = ["donor", "recipient", "volunteer", "admin"];
export const SIGNUP_ROLES = ["donor", "recipient", "volunteer"]; // nobody can choose admin
export const CATEGORIES = ["Medical", "Education", "Food", "Utility", "Shelter"];
export const GIVING = ["Zakat", "Sadaqah"];
export const CASE_STATUSES = ["pending", "verified", "rejected"];
export const DONATION_STATUSES = ["pledged", "received"];
export const SKILLS = ["Transport", "Medical care", "Tutoring", "Groceries", "Home repair"];
export const OFFER_STATUSES = ["open", "matched", "closed"];

// "medical care" becomes "Medical care"
export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
