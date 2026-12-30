import mongoose from "mongoose";
import { DONATION_STATUSES } from "../lib/options.mjs";

const { Schema, model, models } = mongoose;

// A promise to give. No real payment happens in the app.
const DonationSchema = new Schema(
  {
    case: { type: Schema.Types.ObjectId, ref: "Case", required: true, index: true },
    donor: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    message: { type: String, default: "", trim: true },
    status: { type: String, enum: DONATION_STATUSES, default: "pledged" },
  },
  { timestamps: true }
);

export default models.Donation || model("Donation", DonationSchema);
