import mongoose from "mongoose";


export const MagicLinkSchema = new mongoose.Schema({
  email: { type: String, required: true },
  token: { type: String, required: true },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

// add TTL index to automatically delete expired documents
MagicLinkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const MagicLink = mongoose.model("MagicLink", MagicLinkSchema);