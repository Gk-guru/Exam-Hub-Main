import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
  title: String,
  subject: { type: String, default: "" },
  examCode: { type: String, unique: true },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
  timeLimit: { type: Number, default: 30 },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model("Exam", examSchema);
