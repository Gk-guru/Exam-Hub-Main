import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam" },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  answers: [Number],
  score: Number,
  total: Number,
}, { timestamps: true });

export default mongoose.model("Attempt", attemptSchema);
