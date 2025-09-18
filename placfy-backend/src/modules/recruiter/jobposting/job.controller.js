import Job from "./job.model.js";
import { ROLES } from "../../../constants/roles.js";
import { sendNotification } from "../../../utils/notificationHelper.js";
/**
 * Create a job
 * POST /api/v1/recruiter/jobs
 * Roles allowed: recruiter, hr, recruiter+hr
 */
export const createJob = async (req, res) => {
  try {
    const payload = { ...req.body, postedBy: req.user.id };
    const job = new Job(payload);
    await job.save();

    // send notification (optional)
    await sendNotification(
      req.user.id,
      `Job "${job.title}" has been posted successfully.`,
      "Success"
    );

    return res.status(201).json({ success: true, job });
  } catch (err) {
    console.error("createJob:", err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

/**
 * Get list of jobs with search, filters & pagination
 * GET /api/v1/recruiter/jobs
 * Query params supported:
 *  q (text search), location, minSalary, maxSalary, experience, postedBy, status, tags, page, limit, sort
 */
export const getJobs = async (req, res) => {
  try {
    const {
      q, location, minSalary, maxSalary, experienceMin, experienceMax,
      postedBy, status, tags, page = 1, limit = 20, sort = "-createdAt"
    } = req.query;

    const filter = {};

    if (q) filter.$text = { $search: q };
    if (location) filter.location = new RegExp(location, "i");
    if (status) filter.status = status;
    if (postedBy) filter.postedBy = postedBy;
    if (tags) filter.tags = { $in: tags.split(",").map(t => t.trim()) };
    if (minSalary || maxSalary) {
      filter.$and = [];
      if (minSalary) filter.$and.push({ salaryMax: { $gte: Number(minSalary) } });
      if (maxSalary) filter.$and.push({ salaryMin: { $lte: Number(maxSalary) } });
    }
    if (experienceMin || experienceMax) {
      filter.$and = filter.$and || [];
      if (experienceMin) filter.$and.push({ experienceMax: { $gte: Number(experienceMin) } });
      if (experienceMax) filter.$and.push({ experienceMin: { $lte: Number(experienceMax) } });
    }

    const skip = (Math.max(Number(page), 1) - 1) * Number(limit);
    const query = Job.find(filter)
      .populate("postedBy", "firstName lastName email role")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const [jobs, total] = await Promise.all([query.exec(), Job.countDocuments(filter)]);

    return res.json({
      success: true,
      meta: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit) || 1) },
      jobs
    });
  } catch (err) {
    console.error("getJobs:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Get single job by id
 * GET /api/v1/recruiter/jobs/:id
 */
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("postedBy", "firstName lastName email role");
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    return res.json({ success: true, job });
  } catch (err) {
    console.error("getJobById:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Update job
 * PUT /api/v1/recruiter/jobs/:id
 * Allowed: owner (postedBy) OR users with role HR or BOTH
 */
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    const userRole = req.user.role;
    const userId = req.user.id;

    const isOwner = job.postedBy.toString() === userId;
    const canEdit = isOwner || userRole === ROLES.HR || userRole === ROLES.BOTH;

    if (!canEdit) return res.status(403).json({ success: false, message: "Forbidden: cannot edit this job" });

    Object.assign(job, req.body);
    await job.save();
    return res.json({ success: true, job });
  } catch (err) {
    console.error("updateJob:", err);
    return res.status(400).json({ success: false, message: err.message });
  }
};

/**
 * Delete job
 * DELETE /api/v1/recruiter/jobs/:id
 * Allowed: owner (postedBy) OR users with role HR or BOTH
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    const userRole = req.user.role;
    const userId = req.user.id;
    const isOwner = job.postedBy.toString() === userId;
    const canDelete = isOwner || userRole === ROLES.HR || userRole === ROLES.BOTH;

    if (!canDelete) return res.status(403).json({ success: false, message: "Forbidden: cannot delete this job" });

    await job.remove();
    return res.json({ success: true, message: "Job deleted" });
  } catch (err) {
    console.error("deleteJob:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

