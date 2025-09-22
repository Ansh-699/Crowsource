import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./lib/db.js";
import { verifyEmailConfig } from "./lib/emailService.js";
import authRoutes from "./routes/auth.js";
import otpRoutes from "./routes/otp.js";
import issuesRoutes from "./routes/issues.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

// Initialize database and email service
const initializeServices = async () => {
  await connectDB();
  await verifyEmailConfig();
};

initializeServices();

const app = express();

// Get allowed origins from environment or use defaults for development
const allowedOrigins = process.env.ACCESS_POINTS 
  ? process.env.ACCESS_POINTS.split(',').map(origin => origin.trim())
  : ['http://localhost:5173', 'http://localhost:5174'];

console.log("🔧 Allowed CORS origins:", allowedOrigins);

// Simple and permissive CORS configuration for development
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log("Blocked by CORS:", origin);
      console.log("Allowed origins:", allowedOrigins);
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

app.use(bodyParser.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/issues", issuesRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
