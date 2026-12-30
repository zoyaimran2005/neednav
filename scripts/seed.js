// Fills the database with made-up sample records.   Run it with: npm run seed
// It only adds records. Running it again does nothing if the sample users already exist.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Case from "../models/Case.js";
import Donation from "../models/Donation.js";
import VolunteerOffer from "../models/VolunteerOffer.js";
import Notification from "../models/Notification.js";

const { MONGODB_URI, DEMO_PASSWORD } = process.env;
if (!MONGODB_URI || !DEMO_PASSWORD) throw new Error("Set MONGODB_URI and DEMO_PASSWORD in .env.local first");

const people = [
  ["admin", "Demo Admin", "admin", "Lahore"],
  ["recipient", "Rashid Mehboob", "recipient", "Lahore"],
  ["recipient2", "Shazia Parveen", "recipient", "Karachi"],
  ["recipient3", "Nadeem Akhtar", "recipient", "Multan"],
  ["donor", "Bilal Sheikh", "donor", "Islamabad"],
  ["donor2", "Hina Qureshi", "donor", "Karachi"],
  ["donor3", "Omar Farooqi", "donor", "Lahore"],
  ["donor4", "Sana Malik", "donor", "Faisalabad"],
  ["volunteer", "Usman Tariq", "volunteer", "Lahore"],
  ["volunteer2", "Mariam Javed", "volunteer", "Karachi"],
  ["volunteer3", "Danish Raza", "volunteer", "Multan"],
];

// owner (0-2), title, category, giving, city, goal, status, description
const cases = [
  [0, "Heart surgery for a father of three", "Medical", "Zakat", "Lahore", 450000, "verified", "He needs a bypass operation next month. The family has paid for the tests and needs help with the surgery."],
  [1, "Overdue electricity bill", "Utility", "Sadaqah", "Karachi", 20000, "verified", "Two months of bills are unpaid after a job loss, and the connection will be cut soon."],
  [2, "Monthly food and groceries", "Food", "Zakat", "Multan", 30000, "verified", "A family of six needs flour, rice, lentils and oil for one month."],
  [0, "School fees for two sisters", "Education", "Zakat", "Lahore", 48000, "verified", "Fees for one term, for sisters in grade 6 and grade 8."],
  [1, "Roof repair before the rain", "Shelter", "Sadaqah", "Hyderabad", 85000, "verified", "The roof of a two-room house leaks and one wall is damp."],
  [2, "Insulin for six months", "Medical", "Zakat", "Bahawalpur", 54000, "verified", "Monthly insulin and test strips for a mother with diabetes."],
  [0, "University admission fee", "Education", "Sadaqah", "Faisalabad", 65000, "verified", "Admission fee for a student who has a place in a computer science program."],
  [1, "Three months of house rent", "Shelter", "Zakat", "Karachi", 75000, "verified", "Rent support for a widow with two young children."],
  [2, "Wheelchair for an elderly man", "Medical", "Sadaqah", "Multan", 28000, "pending", "He can't walk after a stroke and needs a simple folding wheelchair."],
  [0, "Winter clothes and blankets", "Shelter", "Sadaqah", "Quetta", 36000, "pending", "Warm clothes for four children and blankets for the home."],
  [1, "Gas connection arrears", "Utility", "Sadaqah", "Rawalpindi", 18000, "pending", "Unpaid gas bills from last winter."],
  [2, "Ramadan ration for a street", "Food", "Zakat", "Multan", 200000, "rejected", "Food packs for several homes on one street."],
];

// donor (0-3), case number, amount, status, message
const donations = [
  [0, 0, 50000, "received", "Praying for a full recovery."], [1, 0, 75000, "received", ""], [2, 0, 25000, "pledged", "For the surgery fund."],
  [3, 1, 8000, "received", ""], [0, 1, 5000, "pledged", ""], [1, 2, 10000, "received", "For groceries."],
  [2, 2, 6000, "pledged", ""], [3, 3, 16000, "received", "Best of luck at school."], [0, 3, 12000, "pledged", ""],
  [1, 4, 20000, "pledged", ""], [2, 5, 18000, "received", "Two months of insulin."], [3, 6, 15000, "pledged", ""],
  [0, 7, 25000, "received", "One month of rent."], [1, 7, 10000, "pledged", ""],
];

// volunteer (0-2), title, skill, city, days from now, status, description
const offers = [
  [0, "Hospital trips in Lahore", "Transport", "Lahore", 2, "open", "I have a car and can drive patients to appointments on weekends."],
  [1, "Maths tutoring, grades 6 to 8", "Tutoring", "Karachi", 5, "open", "Two evenings a week, online or in person."],
  [2, "Grocery delivery for elderly people", "Groceries", "Multan", 1, "matched", "I can shop and deliver every Friday."],
  [0, "Small electrical repairs", "Home repair", "Lahore", 7, "open", "Switches, fans and basic wiring."],
  [1, "Blood pressure and sugar checks", "Medical care", "Karachi", 3, "matched", "I am a trained nurse with my own equipment."],
  [2, "Moving furniture and supplies", "Transport", "Multan", 10, "open", "I have a pickup available in the mornings."],
  [0, "English reading practice", "Tutoring", "Lahore", 4, "closed", "One hour a day for young children."],
  [1, "Weekly ration packing", "Groceries", "Karachi", 6, "open", "I can help pack and sort food on Sundays."],
  [2, "Roof and wall patching", "Home repair", "Bahawalpur", 14, "open", "Ten years of experience in masonry."],
  [0, "Care for a patient at home", "Medical care", "Lahore", 8, "open", "Daytime care, three days a week."],
];

const email = (key) => `${key}@demo.neednav.test`;

await mongoose.connect(MONGODB_URI);
if (await User.exists({ email: email("admin") })) {
  console.log("The sample records are already there. Nothing was changed.");
} else {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const users = await User.create(people.map(([key, name, role, city]) => (
    { name, role, city, email: email(key), passwordHash, emailVerified: new Date() }
  )), { ordered: true });
  const byRole = (role) => users.filter((user) => user.role === role);
  const [recipients, donors, volunteers] = ["recipient", "donor", "volunteer"].map(byRole);

  const savedCases = await Case.create(cases.map(([owner, title, category, giving, city, goal, status, description]) => (
    { title, category, giving, city, goal, status, description, createdBy: recipients[owner]._id,
      adminNote: status === "rejected" ? "Please submit one case per family, with details for each home." : "" }
  )), { ordered: true });
  await Donation.create(donations.map(([donor, number, amount, status, message]) => (
    { donor: donors[donor]._id, case: savedCases[number]._id, amount, status, message }
  )));
  await VolunteerOffer.create(offers.map(([who, title, skill, city, days, status, description]) => (
    { volunteer: volunteers[who]._id, title, skill, city, status, description, availableFrom: new Date(Date.now() + days * 86400000) }
  )));
  await Notification.create([
    ...savedCases.filter((item) => item.status !== "pending").map((item) => (
      { user: item.createdBy, text: `Your case "${item.title}" was ${item.status}.`, link: `/cases/${item._id}` }
    )),
    ...savedCases.filter((item) => item.status === "pending").map((item) => (
      { user: users[0]._id, text: `New case to check: "${item.title}".`, link: `/cases/${item._id}` }
    )),
  ]);
  console.log("Sample records added.");
}
for (const m of [User, Case, Donation, VolunteerOffer, Notification]) console.log(m.modelName, await m.countDocuments());
await mongoose.disconnect();
