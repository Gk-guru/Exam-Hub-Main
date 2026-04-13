import express from "express";
import multer from "multer";
import XLSX from "xlsx";
import Question from "../models/Question.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Get questions (students/teachers see their own, admin sees all)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const filter = {};

    // Students and teachers see only their own questions
    if (req.userRole !== "admin") {
      filter.createdBy = req.userId;
    }

    const questions = await Question.find(filter).populate("createdBy", "name");

    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add single question
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      questionText,
      options,
      correctAnswer,
      subject,
      topic,
      difficulty,
    } = req.body;

    const question = new Question({
      questionText,
      options,
      correctAnswer,
      subject: subject || "",
      topic: topic || "",
      difficulty: difficulty || "medium",
      createdBy: req.userId,
    });

    await question.save();

    res.json(question);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete question
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.json({ message: "Question deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/upload-excel", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    const questionsToInsert = [];

    for (const row of rows) {
      const questionText = String(
        row.QuestionText ||
        row.questionText ||
        row.Question ||
        row.question ||
        ""
      ).trim();

      const options = [
        String(row.Option1 || row.option1 || row.A || row.a || row.OptionA || "").trim(),
        String(row.Option2 || row.option2 || row.B || row.b || row.OptionB || "").trim(),
        String(row.Option3 || row.option3 || row.C || row.c || row.OptionC || "").trim(),
        String(row.Option4 || row.option4 || row.D || row.d || row.OptionD || "").trim(),
      ];

      let correctAnswerValue = String(
        row.CorrectAnswer ||
        row.correctAnswer ||
        row.Answer ||
        row.answer ||
        ""
      ).trim();

      if (!questionText || options.every((opt) => !opt)) {
        continue;
      }

      let correctAnswerIndex = -1;
      const correctAnswerLower = correctAnswerValue.toLowerCase();

      for (let i = 0; i < options.length; i++) {
        if (options[i].toLowerCase() === correctAnswerLower) {
          correctAnswerIndex = i;
          break;
        }
      }

      if (correctAnswerIndex === -1) {
        const num = Number(correctAnswerValue);
        if (!isNaN(num) && num >= 1 && num <= 4) {
          correctAnswerIndex = num - 1; // 1 → 0, 2 → 1, etc.
        }
      }

      if (correctAnswerIndex === -1) {
        console.warn(
          `Skipped question "${questionText}" – correct answer "${correctAnswerValue}" not found in options`
        );
        continue;
      }

      questionsToInsert.push({
        questionText,
        options,
        correctAnswer: correctAnswerIndex, // now it's 0, 1, 2, or 3
        subject: String(row.Subject || row.subject || "").trim(),
        topic: String(row.Topic || row.topic || "").trim(),
        difficulty: String(row.Difficulty || row.difficulty || "medium")
          .toLowerCase()
          .trim(),
        createdBy: req.userId,
      });
    }

    if (questionsToInsert.length === 0) {
      return res.status(400).json({
        message: "No valid questions found in the file (check format and correct answer matching)",
      });
    }

    const savedQuestions = await Question.insertMany(questionsToInsert);

    res.json({
      message: `${savedQuestions.length} questions added successfully`,
      count: savedQuestions.length,
    });
  } catch (err) {
    console.error("Excel upload error:", err);
    res.status(500).json({ message: err.message || "Server error during upload" });
  }
});
export default router;