import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

// A short message shown on one user's dashboard
const NotificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    text: { type: String, required: true },
    link: { type: String, default: "/dashboard" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default models.Notification || model("Notification", NotificationSchema);
