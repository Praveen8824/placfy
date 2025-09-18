import Interview from "./interviewModel.js";

// Schedule new interview
export const scheduleInterview = async (data) => {
  const interview = new Interview(data);
  return await interview.save();
};

// Get interviews by recruiter
export const getInterviewsByRecruiter = async (recruiterId) => {
  return await Interview.find({ recruiterId }).populate("candidateId", "name email phone");
};

// Update interview
export const updateInterview = async (id, data) => {
  return await Interview.findByIdAndUpdate(id, data, { new: true });
};

// Delete/cancel interview
export const cancelInterview = async (id) => {
  return await Interview.findByIdAndDelete(id);
};
