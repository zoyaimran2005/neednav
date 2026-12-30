// The pledge form, used for both adding and editing
export const donationFields = (donation = {}) => [
  { label: "Amount (PKR)", name: "amount", inputMode: "numeric", placeholder: "5000", defaultValue: donation.amount },
  { label: "Message (optional)", name: "message", type: "textarea", defaultValue: donation.message },
];
