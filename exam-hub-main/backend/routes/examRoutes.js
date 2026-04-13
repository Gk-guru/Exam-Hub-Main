import express from "express";
import Exam from "../models/Exam.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get exams (filtered by role)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = {};

    if (req.userRole === "teacher") {
      filter.createdBy = req.userId;
    }
    if (req.userRole === "student") {
      filter.status = "approved";
    }

    const exams = await Exam.find(filter)
      .populate("questions")
      .populate("createdBy", "name");

    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create exam
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, subject, questions, timeLimit } = req.body;

    const examCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const exam = new Exam({
      title,
      subject: subject || "",
      examCode,
      questions,
      timeLimit: timeLimit || 30,
      status: "pending",
      createdBy: req.userId,
    });

    await exam.save();
    res.json(exam);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get exam by code (public for students)
router.get("/code/:code", authMiddleware, async (req, res) => {
  try {
    const exam = await Exam.findOne({
      examCode: req.params.code,
      status: "approved",
    }).populate("questions");

    if (!exam) {
      return res.status(404).json({ message: "Exam not found or not approved" });
    }

    res.json(exam);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update exam (approve/reject + optional fields)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const update = {};

    if (req.body.status) update.status = req.body.status;
    if (req.body.title) update.title = req.body.title;
  

    const exam = await Exam.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json(exam);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete exam
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);

    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    res.json({ message: "Exam deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;