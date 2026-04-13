import express from "express";
import Invite from "../models/Invite.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Generate invite code (admin/teacher only - you may want to add role check)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { role } = req.body;

    const code = Math.random().toString(36).substring(2, 10).toUpperCase();

    const invite = new Invite({
      code,
      role: role || "student",
      createdBy: req.userId,
    });

    await invite.save();

    res.json(invite);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all invites (with populated usedBy info)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const invites = await Invite.find({})
      .populate("usedBy", "name username");

    res.json(invites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Validate / use invite code (public endpoint - called during registration)
router.post("/use/:code", async (req, res) => {
  try {
    const invite = await Invite.findOne({
      code: req.params.code,
      used: false,
    });

    if (!invite) {
      return res.status(400).json({ message: "Invalid or already used invite code" });
    }

    res.json({
      role: invite.role,
      inviteId: invite._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete invite
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const invite = await Invite.findByIdAndDelete(req.params.id);

    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    res.json({ message: "Invite deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;