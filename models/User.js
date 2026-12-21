import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },          // empty for Google-only users
    emailVerified: { type: Date, default: null },
    provider: { type: String, enum: ["credentials", "google"], default: "credentials" },
    image: { type: String },
    verifyToken: { type: String },
    verifyTokenExpiry: { type: Date },
    resetToken: { type: String },
    resetTokenExpiry: { type: Date },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// "models.User ||" stops an "OverwriteModelError" on hot reload
export default models.User || model("User", UserSchema);