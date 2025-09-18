import express from "express";
import { authenticate, authorize } from "../../../middleware/auth.js";
import {
  createClient,
  getClients,
  updateClient,
  deleteClient,
  linkCandidateToClient,
  getClientCandidates,
} from "./clientController.js";

const router = express.Router();

router.use(authenticate);
router.use(authorize("Recruiter"));

// Client CRUD
router.post("/", createClient);
router.get("/", getClients);
router.put("/:id", updateClient);
router.delete("/:id", deleteClient);

// Candidate linking
router.post("/link-candidate", linkCandidateToClient);
router.get("/:clientId/candidates", getClientCandidates);

export default router;
