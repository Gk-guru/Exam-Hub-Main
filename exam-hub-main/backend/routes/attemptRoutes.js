import express from "express";
import Attempt from "../models/Attempt.js";
import Exam from "../models/Exam.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit attempt
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { examId, answers } = req.body;

    const existingAttempt = await Attempt.findOne({
      examId: examId,
      studentId: req.userId,
    });

    if (existingAttempt) {
      return res.status(403).json({
        message: "You have already attempted this exam.",
      });
    }

    const exam = await Exam.findById(examId).populate("questions");
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    let score = 0;
    for (let i = 0; i < exam.questions.length; i++) {
      if (answers[i] === exam.questions[i].correctAnswer) {
        score++;
      }
    }

    const attempt = new Attempt({
      examId: examId,
      studentId: req.userId,
      answers: answers,
      score: score,
      total: exam.questions.length,
    });

    await attempt.save();
    res.json(attempt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get attempts
router.get("/", authMiddleware, async (req, res) => {
  try {
    let attempts;

    if (req.userRole === "student") {
      attempts = await Attempt.find({ studentId: req.userId })
        .populate("examId", "title subject")
        .populate("studentId", "name username");
    } else {
      attempts = await Attempt.find({})
        .populate("examId", "title subject createdBy")
        .populate("studentId", "name username");

      if (req.userRole === "teacher") {
        attempts = attempts.filter((a) => {
          return a.examId && a.examId.createdBy && a.examId.createdBy.toString() === req.userId;
        });
      }
    }

    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;