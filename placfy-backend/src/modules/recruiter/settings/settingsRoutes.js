import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js";
import { getSettings, updateSettings } from "./settingsController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("Recruiter"));

// Routes
router.get("/", getSettings);
router.put("/", updateSettings);

export default router;
