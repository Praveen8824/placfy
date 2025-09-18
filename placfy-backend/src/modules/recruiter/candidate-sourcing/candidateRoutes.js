import express from "express";
import { upload, uploadCandidates, getCandidates, shortlistCandidate } from "./candidateController.js";

const router = express.Router();

router.post("/upload", upload.single("file"), uploadCandidates);
router.get("/", getCandidates);
router.post("/:id/shortlist", shortlistCandidate);

export default router;
