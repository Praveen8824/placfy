import multer from "multer";
import fs from "fs";
import path from "path";
import Candidate from "./candidateModel.js";
import { parseCandidateFile } from "../../../utils/fileParser.js";

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Upload candidate file and save extracted candidates
const uploadCandidates = async (req, res) => {
  try {
    const filePath = req.file.path;

    const candidatesData = await parseCandidateFile(filePath);

    const recruiterId = req.user?.id || null; // if auth not added yet
    const candidatesToSave = candidatesData.map((c) => ({
      ...c,
      uploadedBy: recruiterId,
      sourceFile: req.file.filename,
    }));

    const savedCandidates = await Candidate.insertMany(candidatesToSave);

    // Build filter facets from extracted candidates
    const facets = {
      locations: Array.from(new Set(savedCandidates.map((c) => c.location).filter(Boolean))).sort(),
      skills: Array.from(new Set(savedCandidates.flatMap((c) => c.skills || [])).values()).sort(),
      appliedPosts: Array.from(new Set(savedCandidates.map((c) => c.appliedPost).filter(Boolean))).sort(),
      experienceRanges: ["0-1", "1-3", "3-5", "5-8", "8-12", "12+"]
    };

    res.status(201).json({
      message: "Candidates uploaded successfully",
      count: savedCandidates.length,
      candidates: savedCandidates,
      facets,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error uploading candidates", error: error.message });
  }
};

const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find(req.query); // filters via query
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: "Error fetching candidates", error: error.message });
  }
};

const shortlistCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { shortlisted: true },
      { new: true }
    );
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ message: "Error shortlisting candidate", error: error.message });
  }
};

export { upload, uploadCandidates, getCandidates, shortlistCandidate };
