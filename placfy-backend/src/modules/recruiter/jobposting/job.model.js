import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] }, // list of skill strings
    skills: { type: [String], default: [] },
    location: { type: String, default: "Not specified" },
    jobType: { type: String, enum: ["full-time","part-time","contract","internship","remote"], default: "full-time" },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    currency: { type: String, default: "INR" },
    experienceMin: { type: Number, default: 0 }, // years
    experienceMax: { type: Number },
    status: { type: String, enum: ["draft", "open", "closed"], default: "open" },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    client: { type: String }, // optional client/company name
    tags: { type: [String], default: [] }, // free tags
  },
  { timestamps: true }
);

jobSchema.index({ title: "text", description: "text", skills: "text", requirements: "text" });

const Job = mongoose.model("Job", jobSchema);
export default Job;
