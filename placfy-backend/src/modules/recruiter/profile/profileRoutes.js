import express from "express";
import { getProfile, updateProfile, changePassword } from "./profileController.js";
import { authenticate, authorize } from "../../../middleware/auth.js"; // correct path

const router = express.Router();

router.get("/", authenticate, getProfile);
router.put("/", authenticate, updateProfile);
router.put("/change-password", authenticate, changePassword);

export default router;
