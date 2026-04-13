import mongoose from "mongoose";

const inviteSchema = new mongoose.Schema({
  code: { type: String, unique: true },
  role: { type: String, enum: ["teacher", "student"], default: "student" },
  used: { type: Boolean, default: false },
  usedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model("Invite", inviteSchema);
