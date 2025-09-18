import Interview from "./interviewModel.js";
import { sendNotification } from "../../../utils/notificationHelper.js";
// Schedule a new interview
export const scheduleInterview = async (req, res) => {
  try {
    const { candidateId, jobId, date, time, mode, location, notes } = req.body;
    const interview = new Interview({
      candidateId,
      jobId,
      recruiterId: req.user.id,
      date,
      time,
      mode,
      location,
      notes,
    });
    await interview.save();
    res.status(201).json({ message: "Interview scheduled", interview });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all interviews for the recruiter
export const getInterviews = async (req, res) => {
  try {
    const interviews = await Interview.find({ recruiterId: req.user.id })
      .populate("candidateId", "name email")
      .populate("jobId", "title");
    res.status(200).json({ interviews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update an interview
export const updateInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: "Interview not found" });

    if (interview.recruiterId.toString() !== req.user.id)
      return res.status(403).json({ message: "Unauthorized" });

    Object.assign(interview, req.body);
    await interview.save();
    res.status(200).json({ message: "Interview updated", interview });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cancel/Delete an interview
export const cancelInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ message: "Interview not found" });

    if (interview.recruiterId.toString() !== req.user.id)
      return res.status(403).json({ message: "Unauthorized" });

    interview.status = "Cancelled";
    await interview.save();
    res.status(200).json({ message: "Interview cancelled", interview });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const createInterview = async (req, res) => {
  try {
    const interview = new Interview(req.body);
    await interview.save();

    // send notification to recruiter (creator)
    await sendNotification(
      req.user.id,
      `Interview scheduled with ${interview.candidateName} on ${interview.date}`,
      "Success"
    );

    res.status(201).json(interview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};