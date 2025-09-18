import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js";
import { sendMessage, getMessages, markAsRead } from "./messageController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("Recruiter"));

// Send a message
router.post("/", sendMessage);

// Get conversation with another user
router.get("/:userId", getMessages);

// Mark message as read
router.put("/:id/read", markAsRead);

export default router;
