import mongoose from "mongoose";
import { SKILLS, OFFER_STATUSES } from "../lib/options.mjs";

const { Schema, model, models } = mongoose;

// Time or skills offered by a volunteer
const VolunteerOfferSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    skill: { type: String, enum: SKILLS, required: true },
    city: { type: String, required: true, trim: true },
    availableFrom: { type: Date, required: true },
    status: { type: String, enum: OFFER_STATUSES, default: "open" },
    volunteer: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

export default models.VolunteerOffer || model("VolunteerOffer", VolunteerOfferSchema);
