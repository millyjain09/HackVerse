import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import passport from "passport";
import "./config/passport.js";

import authRoutes from "./routes/auth.routes.js";
import errorHandler from "./middleware/error.middleware.js";
import registrationRoutes from "./routes/registration.routes.js";
import teamRoutes from "./routes/team.routes.js";
import hackathonRoutes from './routes/hackathonRoutes.js';
import adminRoutes from './routes/admin.routes.js';
import submissionRoutes from './routes/submission.routes.js';
import announcementRoutes from './routes/announcement.routes.js';

const app = express();

// Trust reverse proxy (Render / Vercel / Nginx) for secure cookies & IPs
app.set("trust proxy", 1);

// Security Headers
app.use(helmet());

// Enable CORS
const staticAllowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const envOrigins = process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      if (staticAllowedOrigins.includes(origin) || envOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Parse JSON
app.use(express.json());

// Parse URL Encoded Data
app.use(express.urlencoded({ extended: true }));

// Parse Cookies
app.use(cookieParser());

// Initialize Passport
app.use(passport.initialize());

// Logger
app.use(morgan("dev"));

// API Routes
app.use("/api/auth", authRoutes);
app.use('/api', registrationRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/announcements', announcementRoutes);

// Health Check Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Hackathon Management Portal API is running 🚀",
  });
});

app.use(errorHandler);

export default app;
