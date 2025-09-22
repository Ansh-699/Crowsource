import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import OTP from "../models/OTP.js";
import { generateOTP, sendOTPEmail } from "../lib/emailService.js";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Send OTP for email verification
router.post("/send-otp", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }
    
    // Password validation
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }
    
    // Role validation
    const validRoles = ["user", "admin"];
    const userRole = role && validRoles.includes(role) ? role : "user";

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Generate OTP
    const otp = generateOTP();
    
    // Delete any existing OTP for this email
    await OTP.deleteMany({ email: email.toLowerCase().trim() });
    
    // Store OTP and user data temporarily
    const otpRecord = new OTP({
      email: email.toLowerCase().trim(),
      otp,
      userData: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashedPassword,
        role: userRole
      }
    });
    
    await otpRecord.save();
    
    // Send OTP email
    const emailResult = await sendOTPEmail(email, otp, name);
    
    if (!emailResult.success) {
      // If email fails, delete the OTP record
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(500).json({ 
        message: "Failed to send verification email. Please try again." 
      });
    }
    
    res.status(200).json({ 
      message: "OTP sent successfully to your email address",
      email: email.toLowerCase().trim()
    });
    
  } catch (err) {
    console.error("Send OTP error:", err);
    res.status(500).json({ message: "Internal server error. Please try again." });
  }
});

// Verify OTP and complete signup
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }
    
    // Find OTP record
    const otpRecord = await OTP.findOne({ 
      email: email.toLowerCase().trim(),
      otp: otp.trim()
    });
    
    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }
    
    // Check if already verified
    if (otpRecord.verified) {
      return res.status(400).json({ message: "OTP already used" });
    }
    
    // Create user with stored data
    const { name, email: userEmail, password, role } = otpRecord.userData;
    
    const user = await User.create({
      name,
      email: userEmail,
      password,
      role
    });
    
    // Mark OTP as verified and delete it
    await OTP.deleteOne({ _id: otpRecord._id });
    
    res.status(201).json({ 
      message: "Email verified and account created successfully!",
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
    
  } catch (err) {
    console.error("Verify OTP error:", err);
    res.status(500).json({ message: "Internal server error. Please try again." });
  }
});

// Resend OTP
router.post("/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    
    // Find existing OTP record
    const existingOTP = await OTP.findOne({ email: email.toLowerCase().trim() });
    
    if (!existingOTP) {
      return res.status(404).json({ message: "No pending verification found for this email" });
    }
    
    // Generate new OTP
    const newOTP = generateOTP();
    
    // Update OTP record
    existingOTP.otp = newOTP;
    existingOTP.createdAt = new Date();
    existingOTP.verified = false;
    await existingOTP.save();
    
    // Send new OTP email
    const emailResult = await sendOTPEmail(email, newOTP, existingOTP.userData.name);
    
    if (!emailResult.success) {
      return res.status(500).json({ 
        message: "Failed to send verification email. Please try again." 
      });
    }
    
    res.status(200).json({ 
      message: "New OTP sent successfully to your email address" 
    });
    
  } catch (err) {
    console.error("Resend OTP error:", err);
    res.status(500).json({ message: "Internal server error. Please try again." });
  }
});

export default router;