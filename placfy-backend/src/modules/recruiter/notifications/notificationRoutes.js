import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js";
import {
  createNotification,
  fetchNotifications,
  markAsRead,
  deleteNotification,
} from "./notificationController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("Recruiter"));

// CRUD routes
router.post("/", createNotification);
router.get("/", fetchNotifications);
router.patch("/:id/read", markAsRead);
router.delete("/:id", deleteNotification);

export default router;
