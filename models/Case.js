import mongoose from "mongoose";
import { CATEGORIES, GIVING, CASE_STATUSES } from "../lib/options.mjs";

const { Schema, model, models } = mongoose;

// A request for help, written by a recipient and checked by an admin
const CaseSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    giving: { type: String, enum: GIVING, required: true },
    city: { type: String, required: true, trim: true },
    goal: { type: Number, required: true, min: 1 },
    status: { type: String, enum: CASE_STATUSES, default: "pending", index: true },
    adminNote: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

export default models.Case || model("Case", CaseSchema);
