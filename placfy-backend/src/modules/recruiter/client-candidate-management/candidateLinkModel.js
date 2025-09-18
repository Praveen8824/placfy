import mongoose from "mongoose";

const candidateLinkSchema = new mongoose.Schema(
  {
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
    notes: { type: String },
  },
  { timestamps: true }
);

const CandidateLink = mongoose.model("CandidateLink", candidateLinkSchema);
export default CandidateLink;
