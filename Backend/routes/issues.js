import express from "express";
import Issue from "../models/Issue.js";
import User from "../models/User.js";
import { upload } from "../lib/cloudinary.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// GET /api/issues/public - Get public issues stats (no auth required)
router.get("/public", async (req, res) => {
  try {
    // Get total counts
    const totalIssues = await Issue.countDocuments();
    const resolvedIssues = await Issue.countDocuments({ status: 'resolved' });
    const inProgressIssues = await Issue.countDocuments({ status: 'in-progress' });
    
    // Get recent issues for display
    const recentIssues = await Issue.find()
      .populate('reporter', 'name')
      .sort({ createdAt: -1 })
      .limit(6);

    // Get unique reporters count
    const allReporters = await Issue.distinct('reporter');
    const activeUsers = allReporters.length;

    res.json({
      success: true,
      stats: {
        totalIssues,
        resolvedIssues,
        inProgressIssues,
        activeUsers
      },
      recentIssues,
      count: recentIssues.length
    });
  } catch (error) {
    console.error("Error fetching public issues:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error fetching issues" 
    });
  }
});

// Authentication middleware (reused from auth.js)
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

// GET /api/issues - Get all issues with optional filters
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { status, category, reporter, lat, lng, radius } = req.query;
    let query = {};

    // Apply filters
    if (status) query.status = status;
    if (category) query.category = category;
    if (reporter) query.reporter = reporter;

    // Geospatial query if coordinates provided
    if (lat && lng) {
      const radiusInKm = radius || 10; // Default 10km radius
      query.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: radiusInKm * 1000 // Convert to meters
        }
      };
    }

    const issues = await Issue.find(query)
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: issues,
      count: issues.length
    });
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error fetching issues" 
    });
  }
});

// POST /api/issues - Create new issue
router.post("/", authenticateToken, upload.array('photos', 5), async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, address } = req.body;

    // Validation
    if (!title || !description || !category || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Title, description, category, latitude, and longitude are required"
      });
    }

    // Validate coordinates
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: "Invalid coordinates"
      });
    }

    // Process uploaded photos from Cloudinary
    const photos = req.files ? req.files.map(file => ({
      filename: file.filename,
      path: file.path, // Cloudinary URL
      publicId: file.filename, // Cloudinary public ID
      originalName: file.originalname
    })) : [];

    const newIssue = new Issue({
      title,
      description,
      category,
      location: {
        type: "Point",
        coordinates: [lng, lat],
        address: address || ""
      },
      photos,
      reporter: req.user._id
    });

    const savedIssue = await newIssue.save();
    await savedIssue.populate('reporter', 'name email');

    res.status(201).json({
      success: true,
      message: "Issue reported successfully",
      data: savedIssue
    });
  } catch (error) {
    console.error("Error creating issue:", error);
    res.status(500).json({
      success: false,
      message: "Error creating issue"
    });
  }
});

// GET /api/issues/:id - Get specific issue
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name email')
      .populate('upvotes', 'name email');

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    res.json({
      success: true,
      data: issue
    });
  } catch (error) {
    console.error("Error fetching issue:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching issue"
    });
  }
});

// PATCH /api/issues/:id - Update issue (admin only for status changes)
router.patch("/:id", authenticateToken, async (req, res) => {
  try {
    const { status, title, description } = req.body;
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    // Check permissions
    const isOwner = issue.reporter.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (status && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only admins can update issue status"
      });
    }

    if ((title || description) && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only the reporter or admin can update issue details"
      });
    }

    // Update allowed fields
    if (status && isAdmin) issue.status = status;
    if (title && (isOwner || isAdmin)) issue.title = title;
    if (description && (isOwner || isAdmin)) issue.description = description;

    const updatedIssue = await issue.save();
    await updatedIssue.populate('reporter', 'name email');

    res.json({
      success: true,
      message: "Issue updated successfully",
      data: updatedIssue
    });
  } catch (error) {
    console.error("Error updating issue:", error);
    res.status(500).json({
      success: false,
      message: "Error updating issue"
    });
  }
});

// POST /api/issues/:id/upvote - Toggle upvote for issue
router.post("/:id/upvote", authenticateToken, async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found"
      });
    }

    const userId = req.user._id;
    const hasUpvoted = issue.upvotes.includes(userId);

    if (hasUpvoted) {
      // Remove upvote
      issue.upvotes = issue.upvotes.filter(id => id.toString() !== userId.toString());
    } else {
      // Add upvote
      issue.upvotes.push(userId);
    }

    const updatedIssue = await issue.save();
    await updatedIssue.populate('reporter', 'name email');

    res.json({
      success: true,
      message: hasUpvoted ? "Upvote removed" : "Issue upvoted",
      data: {
        issueId: updatedIssue._id,
        upvoteCount: updatedIssue.upvoteCount,
        hasUpvoted: !hasUpvoted
      }
    });
  } catch (error) {
    console.error("Error toggling upvote:", error);
    res.status(500).json({
      success: false,
      message: "Error processing upvote"
    });
  }
});

// GET /api/issues/user/my-issues - Get current user's reported issues
router.get("/user/my-issues", authenticateToken, async (req, res) => {
  try {
    const issues = await Issue.find({ reporter: req.user._id })
      .populate('reporter', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: issues,
      count: issues.length
    });
  } catch (error) {
    console.error("Error fetching user issues:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching your issues"
    });
  }
});

export default router;