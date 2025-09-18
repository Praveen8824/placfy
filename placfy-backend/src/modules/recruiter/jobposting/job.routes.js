import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js"; 
import { ROLES } from "../../../constants/roles.js"; 
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob
} from "./job.controller.js";

const router = express.Router();

// Create job — allowed for recruiter, hr, both
router.post("/", authenticate, authorize(ROLES.RECRUITER, ROLES.HR, ROLES.BOTH), createJob);

// List/search jobs — authenticated users can list
router.get("/", authenticate, getJobs);

// Get job by id
router.get("/:id", authenticate, getJobById);

// Update job
router.put("/:id", authenticate, authorize(ROLES.RECRUITER, ROLES.HR, ROLES.BOTH), updateJob);

// Delete job
router.delete("/:id", authenticate, authorize(ROLES.RECRUITER, ROLES.HR, ROLES.BOTH), deleteJob);

export default router;
