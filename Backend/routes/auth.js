import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Access denied. No valid token provided." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    req.user = user;
    next();
  } catch (err) {
    console.error("Authentication error:", err);
    if (err.name === 'TokenExpiredError') {
      return res.status(403).json({ message: "Token expired. Please login again." });
    }
    res.status(403).json({ message: "Invalid token. Please login again." });
  }
};

// Note: Signup is now handled by OTP routes (/api/otp/send-otp and /api/otp/verify-otp)

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: "24h" }
    );
    
    res.json({ 
      message: "Login successful",
      token, 
      user: { id: user._id, name: user.name, email: user.email, role: user.role } 
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Internal server error. Please try again." });
  }
});

// Protected route example
router.get("/dashboard", authenticateToken, async (req, res) => {
  res.json({ 
    message: `Welcome ${req.user.name}!`, 
    user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } 
  });
});

// Get user profile
router.get("/profile", authenticateToken, async (req, res) => {
  res.json({ 
    user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } 
  });
});

export default router;
