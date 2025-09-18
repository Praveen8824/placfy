import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: String,
  location: String,
  experience: Number,
  skills: [String],
  appliedPost: String,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  sourceFile: String,
  shortlisted: { type: Boolean, default: false },
});

const Candidate = mongoose.model("Candidate", candidateSchema);

export default Candidate;
