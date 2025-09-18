import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";
import { ROLES } from "../constants/roles.js";

const router = Router();

// Health check (public)
router.get("/", (req, res) => {
  res.json({ status: "ok", message: "Placify Backend API is healthy ✅" });
});

// Recruiter-only route
router.get("/recruiter-only", authenticate, authorize(ROLES.RECRUITER), (req, res) => {
  res.json({ message: "Hello Recruiter!" });
});

// HR-only route
router.get("/hr-only", authenticate, authorize(ROLES.HR), (req, res) => {
  res.json({ message: "Hello HR!" });
});

// Recruiter+HR route
router.get("/both", authenticate, authorize(ROLES.BOTH), (req, res) => {
  res.json({ message: "Hello Recruiter + HR!" });
});

export default router;
