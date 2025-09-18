import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import authRoutes from "./modules/authentication/routes/authRoutes.js";
import healthRoutes from './routes/health.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
// recruiter modules
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import jobRoutes from "./modules/recruiter/jobposting/job.routes.js";
import candidateRoutes from "./modules/recruiter/candidate-sourcing/candidateRoutes.js";
import profileRoutes from "./modules/recruiter/profile/profileRoutes.js";
import { authenticate, authorize } from "./middleware/auth.js";
import interviewRoutes from "./modules/recruiter/interview-scheduling/interviewRoutes.js";
import clientRoutes from "./modules/recruiter/client-candidate-management/clientRoutes.js";
import notificationRoutes from "./modules/recruiter/notifications/notificationRoutes.js";
import messageRoutes from "./modules/recruiter/messages/messageRoutes.js";
import settingsRoutes from "./modules/recruiter/settings/settingsRoutes.js";
import subscriptionRoutes from "./modules/recruiter/subscription/subscriptionRoutes.js";

const app = express();

// middleware
app.use(express.json());
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());

// rate limit
app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// routes
app.get("/", (req, res) => {
  res.send("Placify Backend API is running 🚀");
});
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
// recruiter jobs
app.use("/api/v1/recruiter/jobs", jobRoutes);
app.use("/api/v1/health", healthRoutes);
app.use('/api/v1/candidate', candidateRoutes);
app.use("/api/v1/recruiter/profile", profileRoutes);
app.use("/api/v1/recruiter/interviews", interviewRoutes);
app.use("/api/v1/recruiter/clients", clientRoutes);
app.use("/api/v1/recruiter/notifications", notificationRoutes);
app.use("/api/v1/recruiter/messages", messageRoutes);
app.use("/api/v1/recruiter/settings", settingsRoutes);
app.use("/api/v1/recruiter/subscription", subscriptionRoutes);


// error handling
app.use(errorHandler);

// connect DB and start server
connectDB().then(() => {
  app.listen(env.PORT || 4000, () => {
    console.log(`✅ ${env.APP_NAME} running on http://localhost:${env.PORT || 4000}`);
  });
});
