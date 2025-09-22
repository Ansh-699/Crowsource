import mongoose from "mongoose";

const issueSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxLength: 100
  },
  description: {
    type: String,
    required: true,
    maxLength: 1000
  },
  category: {
    type: String,
    required: true,
    enum: ["pothole", "streetlight", "garbage", "water", "traffic", "other"]
  },
  status: {
    type: String,
    enum: ["open", "in-progress", "resolved"],
    default: "open"
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    },
    address: {
      type: String,
      required: false
    }
  },
  photos: [{
    filename: String,
    path: String, // Cloudinary URL
    publicId: String, // Cloudinary public ID for deletion
    originalName: String
  }],
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  upvoteCount: {
    type: Number,
    default: 0
  }
}, { 
  timestamps: true 
});

// Create 2dsphere index for geospatial queries
issueSchema.index({ location: "2dsphere" });

// Update upvote count when upvotes array changes
issueSchema.pre('save', function(next) {
  this.upvoteCount = this.upvotes.length;
  next();
});

export default mongoose.model("Issue", issueSchema);