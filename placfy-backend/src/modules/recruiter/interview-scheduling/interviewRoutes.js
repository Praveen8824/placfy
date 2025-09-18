import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js";
import {
  scheduleInterview,
  getInterviews,
  updateInterview,
  cancelInterview,
} from "./interviewController.js";

const router = express.Router();

// All routes protected
router.use(authenticate);
router.use(authorize("Recruiter")); // only recruiter can access

router.post("/", scheduleInterview); // schedule
router.get("/", getInterviews); // list
router.put("/:id", updateInterview); // update
router.delete("/:id", cancelInterview); // cancel

export default router;
