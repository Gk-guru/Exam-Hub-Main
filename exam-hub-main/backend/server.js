import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import questionRoutes from "./routes/questionRoutes.js";
import examRoutes from "./routes/examRoutes.js";
import attemptRoutes from "./routes/attemptRoutes.js";
import inviteRoutes from "./routes/inviteRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

connectDB();

async function seedAdmin() {
  try {
    const admin = await User.findOne({ username: "admin" });

    if (!admin) {
      const hashed = await bcrypt.hash("admin123", 10);

      await User.create({
        name: "Admin",
        username: "admin",
        password: hashed,
        role: "admin",
        approved: true,
      });

      console.log("Admin user created successfully → username: admin / password: admin123");
    } else {
      console.log("Admin user already exists");
    }
  } catch (err) {
    console.error("Failed to seed admin user:", err.message);
    process.exit(1);
  }
}

seedAdmin();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/invites", inviteRoutes);

app.get("/", (req, res) => {
  res.send("MCQ Assessment API is running");
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});