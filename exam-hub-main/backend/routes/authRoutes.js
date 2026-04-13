import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, username, password, role } = req.body;

    if (!name || !username || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      username,
      password: hashed,
      role: role || "student",
      approved: false,
    });

    await user.save();

    res.json({ message: "Registered successfully. Wait for approval." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    let { username, password } = req.body;
    username = (username || "").trim().toLowerCase();

    const user = await User.findOne({ username }).select('+password');

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Wrong password" });
    }

    if (!user.approved && user.role !== "admin") {
      return res.status(403).json({ message: "Account not approved yet" });
    }

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      _id: userResponse._id,
      name: userResponse.name,
      username: userResponse.username,
      role: userResponse.role,
      approved: userResponse.approved,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;