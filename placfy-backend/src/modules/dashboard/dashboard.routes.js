import express from "express";
import { authenticate, authorize } from "../../middleware/auth.js";
import { getDashboardStats } from "./dashboard.controller.js"; // create this controller

const router = express.Router();

// Only recruiter can access dashboard stats
router.get("/recruiter-dashboard", authenticate, authorize("Recruiter"), getDashboardStats);

export default router;
