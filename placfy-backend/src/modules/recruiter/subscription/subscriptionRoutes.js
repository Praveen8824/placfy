import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js";
import { getSubscription, createOrUpdateSubscription } from "./subscriptionController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("Recruiter"));

// Routes
router.get("/", getSubscription);
router.post("/", createOrUpdateSubscription);

export default router;
