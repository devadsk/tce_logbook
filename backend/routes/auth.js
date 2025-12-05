// routes/auth.js
import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = express.Router();

// Normal Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Normalize email
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.password) 
      return res.json({ success: false, error: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, error: "Invalid email or password" });

    res.json({ success: true, token: "fake-jwt-token", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

// Google Login
router.post("/google-login", async (req, res) => {
  try {
    const { email, fullName, googleId } = req.body;

    if (!email || !googleId) return res.status(400).json({ success: false, error: "Invalid request" });

    let user = await User.findOne({ email });

    if (!user) {
      // Create new user if not exist
      user = new User({ email, fullName, googleId });
      await user.save();
    }

    res.json({ success: true, token: "fake-jwt-token", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

export default router;
